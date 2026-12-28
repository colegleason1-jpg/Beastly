import http from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname } from 'node:path'
import { status, busy, initialize, generate } from './engine.mjs'

const types = {
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.html': 'text/html',
  '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
}
const vendor = new Map([
  ['/diff.js', 'diff/dist/diff.min.js'],
  ['/sans.woff2', '@fontsource-variable/inter/files/inter-latin-wght-normal.woff2'],
  ...['normal', 'italic'].map((style) => [
    '/' + style + '.woff2',
    '@fontsource-variable/newsreader/files/newsreader-latin-standard-' + style + '.woff2',
  ]),
])
const server = http.createServer(async (req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('Referrer-Policy', 'no-referrer')
  res.setHeader('X-Frame-Options', 'DENY')
  res.setHeader('Cache-Control', 'no-store')
  try {
    const path = new URL(req.url, 'http://localhost').pathname
    if (req.method === 'GET') {
      if (path === '/status') {
        res.setHeader('Content-Type', 'application/json')
        return res.end(JSON.stringify({ status, busy }))
      }
      const icon = path.match(/^\/icons\/([a-z0-9-]+\.svg)$/)
      const asset = icon ? 'lucide-static/icons/' + icon[1] : vendor.get(path)
      const name = path === '/' ? '/index.html' : path
      const type = types[extname(name)]
      if (!type || !/^\/(?:[a-z]+\/)?[a-z0-9-]+\.[a-z0-9]+$/.test(name)) throw Error()
      const file = new URL(asset ? './node_modules/' + asset : './web' + name, import.meta.url)
      const data = await readFile(file)
      res.setHeader('Content-Type', type)
      return res.end(data)
    }
    if (path !== '/generate' || req.method !== 'POST') throw Error()
    const origin = req.headers.origin
    if (
      ![
        'http://' + req.headers.host,
        'https://' + req.headers.host,
        ...(process.env.CODEX_PREVIEW_HOST ? ['https://' + process.env.CODEX_PREVIEW_HOST] : []),
      ].includes(origin) ||
      req.headers['content-type'] !== 'application/json'
    )
      return res.writeHead(403).end()
    let body = ''
    req.setEncoding('utf8')
    for await (const chunk of req) {
      body += chunk
      if (body.length > 64000) return res.writeHead(413).end()
    }
    const abort = new AbortController()
    res.once('close', () => abort.abort())
    res.writeHead(200, { 'Content-Type': 'application/x-ndjson', 'X-Accel-Buffering': 'no' })
    res.flushHeaders()
    const send = (data) => res.write(JSON.stringify(data) + '\n')
    try {
      await generate(JSON.parse(body), abort.signal, send)
    } catch (e) {
      if (!abort.signal.aborted) send({ error: e.message })
    }
    res.end()
  } catch {
    res.writeHead(404).end()
  }
})
server.listen(Number(process.env.PORT || 3000), process.env.HOST || '127.0.0.1', () => {
  console.log('Athanor listening on', server.address())
  initialize().then(() => console.log('Local model:', status))
})
