// Read-only observer host. No inbound commands, uploads, external services or package installs.
import http from 'node:http'
import {
  closeSync,
  existsSync,
  fsyncSync,
  mkdirSync,
  openSync,
  readFileSync,
  renameSync,
  writeFileSync,
} from 'node:fs'
import { resolve, join } from 'node:path'
import { homedir } from 'node:os'
import { universe, advance } from '../web/engines/cronus.js'
import { freeze, thaw } from '../web/engines/cronus-archive.js'

const folder = resolve(process.env.CRONUS_HOME || join(homedir(), '.local', 'share', 'cronus'))
const port = Number(process.env.CRONUS_PORT || 4173)
const rate = Number(process.env.CRONUS_RATE || 24)
if (
  !Number.isInteger(rate) ||
  rate < 1 ||
  rate > 240 ||
  !Number.isInteger(port) ||
  port < 1024 ||
  port > 65535
)
  throw Error('Choose a rate of 1–240 ticks/s and a port of 1024–65535.')
const host = '127.0.0.1'
const page = readFileSync(new URL('../web/cronus.html', import.meta.url), 'utf8').replace(
  '<main></main>',
  '<main data-station></main>',
)
if (!page.includes('<main data-station>')) throw Error('Build Cronus before launching.')
const slots = ['a', 'b'].map((k) => join(folder, 'world-' + k + '.json'))
let current = -1,
  w,
  lastSave = 0,
  issue = '',
  day = -1
function commit(path, data) {
  const temp = path + '.part'
  const fd = openSync(temp, 'w', 0o600)
  try {
    writeFileSync(fd, data)
    fsyncSync(fd)
  } finally {
    closeSync(fd)
  }
  renameSync(temp, path)
  const directory = openSync(folder, 'r')
  try {
    fsyncSync(directory)
  } finally {
    closeSync(directory)
  }
}
function save() {
  try {
    const data = freeze(w)
    thaw(data)
    const i = current === 0 ? 1 : 0
    commit(slots[i], data)
    current = i
    lastSave = w.time
    const today = Math.floor(Date.now() / 86400000)
    if (today !== day) {
      commit(join(folder, 'day-' + (today % 7) + '.json'), data)
      day = today
    }
    issue = ''
  } catch (e) {
    issue = 'Checkpoint failed. Export a copy now and check free space.'
    console.error(issue, e.message)
  }
}
function resume() {
  mkdirSync(folder, { recursive: true, mode: 0o700 })
  const present = slots.filter(existsSync)
  for (const file of present) {
    try {
      const candidate = thaw(readFileSync(file, 'utf8'))
      if (!w || w.time < candidate.time) {
        w = candidate
        current = slots.indexOf(file)
      }
    } catch (e) {
      console.warn('Unreadable checkpoint', file, e.message)
    }
  }
  if (!w) {
    if (present.length)
      throw Error('Both checkpoints unreadable. Preserve the folder and restore a daily copy.')
    w = process.env.CRONUS_IMPORT ? thaw(readFileSync(process.env.CRONUS_IMPORT, 'utf8')) : universe()
  }
  save()
  if (lastSave !== w.time || issue) throw Error('Could not create the initial checkpoint.')
}
const server = http.createServer((req, res) => {
  res.setHeader('Cache-Control', 'no-store')
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; frame-ancestors 'none'",
  )
  if (
    req.method !== 'GET' ||
    req.headers.host !== host + ':' + port ||
    !['/', '/snapshot.json'].includes(req.url)
  )
    return res.writeHead(404).end()
  if (req.url === '/')
    return res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }).end(page)
  res.writeHead(200, {
    'Content-Type': 'application/json',
    'X-Saved': String(lastSave),
    'X-Issue': issue,
  })
  res.end(freeze(w))
})
// Claim the listener before touching a checkpoint. The launcher also
// takes an advisory lock on the data directory for the entire process.
server.listen(port, host, () => {
  resume()
  console.log('Cronus at http://' + host + ':' + port + '/ · tick ' + w.time + ' · ' + folder)
  let due = performance.now()
  const clock = setInterval(() => {
    const now = performance.now()
    if (now - due > 500) due = now
    while (due <= now && performance.now() - now < 35) {
      advance(w)
      due += 1000 / rate
    }
  }, 40)
  const checkpoint = setInterval(save, 60000)
  function stop() {
    clearInterval(clock)
    clearInterval(checkpoint)
    save()
    process.exitCode = issue ? 1 : 0
    server.close()
  }
  process.once('SIGTERM', stop)
  process.once('SIGINT', stop)
})
