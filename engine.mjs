import { verify, modelPath } from './scripts/model.mjs'

const instructions = {
  build:
    'Write a small, working standalone HTML app. Use compact HTML, elegant responsive inline CSS, and vanilla JavaScript only. No remote resources, storage or frameworks. Implement interactions. Return ONLY one complete document from <!doctype html> to </html> in under 1000 tokens.',
  plan: 'Write a concise engineering brief in plain text. Include the goal, smallest experiment, state transitions, one invariant, and two concrete test cases. No code. Under 200 words.',
}

let model, Session
export let status = 'checking'
export let busy = false
export async function initialize() {
  try {
    await verify()
    const { getLlama, LlamaChatSession } = await import('node-llama-cpp')
    const llama = await getLlama({ gpu: false, build: 'never' })
    model = await llama.loadModel({ modelPath, useMmap: false })
    Session = LlamaChatSession
    status = 'ready'
  } catch (err) {
    status = 'offline'
    console.error('Local generation unavailable:', err.message)
  }
}

export async function generate({ mode, prompt, context }, signal, send) {
  if (status !== 'ready')
    throw Error(
      status === 'checking'
        ? 'Model loading. Try again shortly.'
        : 'Run npm run model and restart the server, or use a built-in spell.',
    )
  if (busy) throw Error('The CPU is working on another run. Try again when it finishes.')
  if (
    !Object.hasOwn(instructions, mode) ||
    typeof prompt !== 'string' ||
    !prompt.trim() ||
    typeof context !== 'string'
  )
    throw Error('Invalid request.')
  const input = (context ? 'Reference for revision:\n' + context + '\n\n' : '') + 'Request: ' + prompt
  const count = model.tokenize(input).length
  if (count > 4300)
    throw Error('Too much context (' + count + ' tokens). Shorten to 4,300 tokens or start a fresh run.')
  busy = true
  let ctx
  try {
    ctx = await model.createContext({ contextSize: 6144, threads: 2 })
    const chat = new Session({ contextSequence: ctx.getSequence(), systemPrompt: instructions[mode] })
    const output = await chat.promptWithMeta(input, {
      maxTokens: mode === 'build' ? 1550 : 500,
      signal,
      seed: 42,
      temperature: 0.22,
      customStopTriggers: mode === 'build' ? ['</html>', '</HTML>'] : [],
      onTextChunk: (text) => send({ text }),
    })
    if (output.stopReason === 'customStopTrigger') send({ text: '</html>' })
    send({ done: true, truncated: output.stopReason === 'maxTokens' })
  } finally {
    try {
      await ctx?.dispose()
    } finally {
      busy = false
    }
  }
}
