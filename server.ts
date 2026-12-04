// The whole site in one process, for Docker: the built files, the addresses of the rooms, and /api/ai.
import { createReadStream } from 'node:fs'
import { stat } from 'node:fs/promises'
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http'
import { extname, join, normalize, resolve, sep } from 'node:path'
import { createGzip } from 'node:zlib'
import { POST } from './api/ai'

const ROOT = resolve('dist')
const PORT = Number(process.env.PORT ?? 3000)
const MAX_BODY = 8000

const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.woff': 'font/woff', '.woff2': 'font/woff2',
}
const TEXT = new Set(['.html', '.js', '.css', '.json', '.svg'])

async function ai(req: IncomingMessage, res: ServerResponse) {
  if (req.method !== 'POST') return void res.writeHead(405).end()
  let body = ''
  for await (const chunk of req) {
    body += chunk
    if (body.length > MAX_BODY) return void res.writeHead(413, { connection: 'close' }).end()
  }
  const headers = new Headers()
  for (const [k, v] of Object.entries(req.headers)) if (typeof v === 'string') headers.set(k, v)
  const out = await POST(new Request('http://localhost/api/ai', { method: 'POST', headers, body }))
  res.writeHead(out.status, Object.fromEntries(out.headers)).end(await out.text())
}

async function fileOf(path: string) {
  const full = normalize(join(ROOT, path))
  if (full !== ROOT && !full.startsWith(ROOT + sep)) return null
  const s = await stat(full).catch(() => null)
  if (s?.isFile()) return { full, size: s.size }
  if (!s?.isDirectory() || full === ROOT) return null
  const index = join(full, 'index.html')
  const i = await stat(index).catch(() => null)
  return i ? { full: index, size: i.size } : null
}

async function files(req: IncomingMessage, res: ServerResponse) {
  const path = decodeURIComponent(new URL(req.url ?? '/', 'http://localhost').pathname)
  let file = await fileOf(path)
  // an address of the museum, not a file: the app answers
  if (!file && !extname(path)) file = await fileOf('/index.html')
  if (!file) return void res.writeHead(404).end()
  const ext = extname(file.full)
  const headers: Record<string, string | number> = {
    'content-type': TYPES[ext] ?? 'application/octet-stream',
    'cache-control': path.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : ext === '.html' ? 'no-cache' : 'public, max-age=3600',
    'x-content-type-options': 'nosniff',
  }
  if (TEXT.has(ext) && /\bgzip\b/.test(String(req.headers['accept-encoding'] ?? ''))) {
    res.writeHead(200, { ...headers, 'content-encoding': 'gzip', vary: 'accept-encoding' })
    if (req.method === 'HEAD') return void res.end()
    return void createReadStream(file.full).pipe(createGzip()).pipe(res)
  }
  // phones ask for sounds in pieces
  const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range ?? '')
  const start = range ? Number(range[1]) : 0
  const end = range?.[2] ? Math.min(Number(range[2]), file.size - 1) : file.size - 1
  if (range && start > end) return void res.writeHead(416, { 'content-range': `bytes */${file.size}` }).end()
  res.writeHead(range ? 206 : 200, {
    ...headers,
    'accept-ranges': 'bytes',
    'content-length': end - start + 1,
    ...(range ? { 'content-range': `bytes ${start}-${end}/${file.size}` } : {}),
  })
  if (req.method === 'HEAD') return void res.end()
  createReadStream(file.full, { start, end }).pipe(res)
}

createServer((req, res) => {
  const job = req.url?.startsWith('/api/ai') ? ai(req, res) : files(req, res)
  job.catch((e: unknown) => {
    console.error(e)
    if (!res.headersSent) res.writeHead(500)
    res.end()
  })
}).listen(PORT, '0.0.0.0', () => console.info(`Dernier Croissant: port ${PORT}`))
