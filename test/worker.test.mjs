import test from 'node:test'
import assert from 'node:assert/strict'
import worker from '../worker.mjs'
import { unpack } from '../web/engines/stream.js'

const origin = 'https://lab.example'
const secret = 'local-fixture-only-123'
const auth = 'Basic ' + btoa('athanor:' + secret)
const params = { prompt: 'An echo', context: 'Past version', mode: 'build' }
function request(data = params, headers = {}) {
  return new Request(origin + '/generate', {
    method: 'POST',
    headers: {
      authorization: auth,
      origin,
      'content-type': 'application/json',
      ...headers,
    },
    body: JSON.stringify(data),
  })
}
function get(path = '', authorization = auth) {
  return new Request(origin + '/' + path, { headers: { authorization } })
}
const env = {
  ATHANOR_PASSWORD: secret,
  ASSETS: {
    fetch(request) {
      assert.equal(request.headers.get('authorization'), null)
      return new Response('<title>Workbench</title>')
    },
  },
  AI: {},
}
test('Worker requires configuration and authentication before serving the page or model', async () => {
  assert.equal((await worker.fetch(get(), {})).status, 503)
  assert.equal((await worker.fetch(get('', ''), env)).status, 401)
  assert.equal((await worker.fetch(request(params, { authorization: 'bad' }), env)).status, 401)
  assert.match(await (await worker.fetch(get(), env)).text(), /Workbench/)
  assert.equal((await (await worker.fetch(get('status'), env)).json()).status, 'ready')
  assert.equal(
    (await worker.fetch(request(params, { origin: 'https://other.example' }), env)).status,
    403,
  )
  assert.equal((await worker.fetch(request({ ...params, mode: 'unknown' }), env)).status, 400)
  assert.equal((await worker.fetch(request({ ...params, context: 'x'.repeat(65000) }), env)).status, 413)
})
async function packets(sse, data = params) {
  const response = await worker.fetch(request(data), {
    ...env,
    AI: {
      async run(name, options) {
        assert.equal(name, '@cf/qwen/qwen2.5-coder-32b-instruct')
        assert.ok(options.stream)
        assert.equal(
          options.messages[1].content,
          'Reference for revision:\nPast version\n\nRequest: An echo',
        )
        return new ReadableStream({
          start(c) {
            for (const x of new TextEncoder().encode(sse)) c.enqueue(Uint8Array.of(x))
            c.close()
          },
        })
      },
    },
  })
  return Array.fromAsync(unpack(response.body))
}
test('Workers AI streams UTF-8 HTML, partial drafts and text plans through the same app interface', async () => {
  const start = ':keep-alive\r\n\r\ndata: {"response":"<html>🌱"}\r\n\r\n'
  const end = 'data: [DONE]'
  assert.deepEqual(await packets(start + 'data: {"response":"</html>"}\n\n' + end), [
    { text: '<html>🌱' },
    { text: '</html>' },
    { done: true, truncated: false },
  ])
  assert.equal((await packets(start + end)).at(-1).truncated, true)
  assert.equal(
    (await packets('data: {"response":"a brief"}\n\n' + end, { ...params, mode: 'plan' })).at(-1)
      .truncated,
    false,
  )
  for (const s of [start, start + 'data: oops\n', end]) assert.ok((await packets(s)).at(-1).error)
})
test('Provider exceptions surface as errors without passing on internal details', async () => {
  const response = await worker.fetch(request(), {
    ...env,
    AI: {
      run() {
        throw Error('internal')
      },
    },
  })
  const error = (await response.json()).error
  assert.match(error, /Workers AI unavailable/)
  assert.doesNotMatch(error, /internal/)
})
