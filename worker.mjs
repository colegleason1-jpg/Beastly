// Optional personal Cloudflare edition. Only /generate uses Workers AI.
import { timingSafeEqual } from 'node:crypto'

const model = '@cf/qwen/qwen2.5-coder-32b-instruct'
const instructions = {
  build:
    'Create one complete, polished, responsive standalone HTML document. Implement every requested interaction with inline CSS and vanilla JavaScript. Keep supplied selectors and working behaviors during revisions. No remote resources, frameworks or storage. Return only HTML from <!doctype html> through </html>.',
  plan: 'Write a short plain-text engineering brief. Include the goal, the smallest experiment, state transitions, an invariant and two concrete behavior tests. No code. Under 200 words.',
}
const encode = new TextEncoder()
const packet = (data) => encode.encode(JSON.stringify(data) + '\n')
const streamHeaders = { 'Content-Type': 'application/x-ndjson', 'Cache-Control': 'no-store' }
const failed = (error) => new Response(packet({ error }), { headers: streamHeaders })

// Workers AI emits one JSON object per SSE data line. Network chunks can split
// either a Unicode character or an event. Never turn a broken stream into a draft.
function adapt(stream, mode) {
  const reader = stream.getReader()
  const decoder = new TextDecoder()
  let pending = '',
    tail = '',
    truncated = false,
    received = false
  return new ReadableStream({
    async pull(controller) {
      try {
        for (;;) {
          const { done, value } = await reader.read()
          pending += decoder.decode(value, { stream: !done })
          const lines = pending.split('\n')
          pending = done ? '' : lines.pop()
          let emitted = false
          for (const line of lines) {
            if (!line.startsWith('data:')) continue
            const data = line.slice(5).trim()
            if (data === '[DONE]') {
              if (!received) throw Error()
              controller.enqueue(
                packet({
                  done: true,
                  truncated: truncated || (mode === 'build' && !/<\/html>/i.test(tail)),
                }),
              )
              controller.close()
              await reader.cancel().catch(() => {})
              return
            }
            const event = JSON.parse(data)
            if (event.error) throw Error()
            if (event.finish_reason === 'length') truncated = true
            if (typeof event.response !== 'string' || !event.response) continue
            tail = (tail + event.response).slice(-160)
            emitted = received = true
            controller.enqueue(packet({ text: event.response }))
          }
          if (done) throw Error()
          if (emitted) return
        }
      } catch {
        controller.enqueue(packet({ error: 'Workers AI stopped before completing this run.' }))
        controller.close()
        await reader.cancel().catch(() => {})
      }
    },
    cancel(reason) {
      return reader.cancel(reason)
    },
  })
}

async function handle(request, env) {
  const secret = env.ATHANOR_PASSWORD
  if (!secret || !/^[!-~]{20,128}$/.test(secret))
    return new Response('Private instance not configured.', { status: 503 })
  const auth = encode.encode(request.headers.get('authorization') || '')
  const expected = encode.encode('Basic ' + btoa('athanor:' + secret))
  if (auth.length !== expected.length || !timingSafeEqual(auth, expected)) {
    return new Response('Sign in to Athanor.', {
      status: 401,
      headers: { 'WWW-Authenticate': 'Basic realm="Athanor"' },
    })
  }
  const url = new URL(request.url)
  if (request.method === 'GET') {
    if (url.pathname === '/status')
      return Response.json({ status: env.AI ? 'ready' : 'offline', busy: false })
    if (url.pathname === '/') return env.ASSETS.fetch(new Request(url.origin + '/'))
  }
  if (url.pathname !== '/generate' || request.method !== 'POST')
    return new Response(null, { status: 404 })
  if (
    request.headers.get('origin') !== url.origin ||
    request.headers.get('content-type') !== 'application/json'
  )
    return new Response(null, { status: 403 })

  let params
  try {
    let size = 0
    const decoder = new TextDecoder()
    let body = ''
    for await (const chunk of request.body) {
      if ((size += chunk.byteLength) > 64000) return new Response(null, { status: 413 })
      body += decoder.decode(chunk, { stream: true })
    }
    params = JSON.parse(body + decoder.decode())
  } catch {
    return new Response(null, { status: 400 })
  }
  const { mode, prompt, context } = params ?? {}
  if (
    typeof mode !== 'string' ||
    !Object.hasOwn(instructions, mode) ||
    typeof prompt !== 'string' ||
    !prompt.trim() ||
    prompt.length > 6000 ||
    typeof context !== 'string'
  )
    return new Response(null, { status: 400 })
  const content = (context ? 'Reference for revision:\n' + context + '\n\n' : '') + 'Request: ' + prompt
  if (encode.encode(content).length > 27500)
    return failed('Shorten the brief and reference to 27,500 bytes.')
  try {
    const stream = await env.AI.run(model, {
      messages: [
        { role: 'system', content: instructions[mode] },
        { role: 'user', content },
      ],
      max_tokens: mode === 'build' ? 4096 : 600,
      temperature: 0.3,
      stream: true,
    })
    return new Response(adapt(stream, mode), { headers: streamHeaders })
  } catch {
    return failed('Workers AI unavailable. Check your account limits or try again later.')
  }
}
export default {
  async fetch(request, env) {
    const result = await handle(request, env)
    const res = new Response(result.body, result)
    res.headers.set('X-Content-Type-Options', 'nosniff')
    res.headers.set('Referrer-Policy', 'no-referrer')
    res.headers.set('X-Frame-Options', 'DENY')
    res.headers.set('Cache-Control', 'no-store')
    return res
  },
}
