import { createHash } from 'node:crypto'
import { createReadStream } from 'node:fs'
import { mkdir, rename, unlink } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const dir = fileURLToPath(new URL('../.models/', import.meta.url))
export const modelPath = dir + 'coder.gguf'
const sha256 = 'cc324af070c2ecbfd324a30884d2f951a7ff756aba85cb811a6ec436933bb046'
const url =
  'https://huggingface.co/Qwen/Qwen2.5-Coder-1.5B-Instruct-GGUF/resolve/f86cb2c1fa58255f8052cc32aeede1b7482d4361/qwen2.5-coder-1.5b-instruct-q4_k_m.gguf'

export async function verify(path = modelPath) {
  const hash = createHash('sha256')
  for await (const chunk of createReadStream(path)) hash.update(chunk)
  if (hash.digest('hex') !== sha256)
    throw new Error('Unexpected model digest. Check the GGUF file before loading.')
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await mkdir(dir, { recursive: true })
  try {
    await verify()
  } catch (error) {
    if (error.code !== 'ENOENT') throw error
    const tmp = modelPath + '.' + process.pid
    try {
      execFileSync('curl', ['--proto', '=https', '-fL', '--retry', '2', url, '-o', tmp], {
        stdio: 'inherit',
      })
      await verify(tmp)
      await rename(tmp, modelPath)
    } finally {
      await unlink(tmp).catch(() => {})
    }
  }
  console.log('Qwen2.5-Coder-1.5B-Instruct Q4_K_M verified.')
}
