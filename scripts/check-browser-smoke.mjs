import { spawn, spawnSync } from 'node:child_process'
import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { extname, resolve, sep } from 'node:path'

const root = process.cwd()
const mimeTypes = new Map([
  ['.html', 'text/html; charset=utf-8'],
  ['.js', 'text/javascript; charset=utf-8'],
  ['.json', 'application/json; charset=utf-8'],
  ['.png', 'image/png'],
  ['.svg', 'image/svg+xml'],
  ['.txt', 'text/plain; charset=utf-8'],
])

function findChromium() {
  const candidates = [
    process.env.SUMIJS_CHROMIUM_BIN,
    process.env.CHROME_BIN,
    'chromium',
    'chromium-browser',
    'google-chrome',
    'google-chrome-stable',
  ].filter(Boolean)

  return candidates.find((candidate) => {
    const probe = spawnSync(candidate, ['--version'], { stdio: 'ignore' })
    return probe.status === 0
  })
}

const browser = findChromium()
if (browser === undefined) {
  process.stderr.write(
    'Chromium was not found. Set SUMIJS_CHROMIUM_BIN to run the browser smoke test.\n',
  )
  process.exit(1)
}

const server = createServer(async (request, response) => {
  try {
    const requestUrl = new URL(request.url ?? '/', 'http://127.0.0.1')
    const requestedPath =
      requestUrl.pathname === '/' ? '/test/browser/index.html' : requestUrl.pathname
    const filePath = resolve(root, `.${decodeURIComponent(requestedPath)}`)
    const rootPrefix = `${resolve(root)}${sep}`

    if (!filePath.startsWith(rootPrefix)) {
      response.writeHead(403).end('Forbidden')
      return
    }

    const fileStats = await stat(filePath)
    if (!fileStats.isFile()) {
      response.writeHead(404).end('Not found')
      return
    }

    response.writeHead(200, {
      'content-type': mimeTypes.get(extname(filePath)) ?? 'application/octet-stream',
      'cache-control': 'no-store',
    })
    response.end(await readFile(filePath))
  } catch {
    response.writeHead(404).end('Not found')
  }
})

await new Promise((resolveListen, reject) => {
  server.once('error', reject)
  server.listen(0, '127.0.0.1', resolveListen)
})

const address = server.address()
if (address === null || typeof address === 'string') {
  server.close()
  throw new Error('Unable to resolve the browser smoke-test server address.')
}

const url = `http://127.0.0.1:${address.port}/test/browser/index.html`
const argumentsList = [
  '--headless=new',
  '--no-sandbox',
  '--disable-gpu',
  '--disable-dev-shm-usage',
  '--virtual-time-budget=5000',
  '--dump-dom',
  url,
]

const child = spawn(browser, argumentsList, { stdio: ['ignore', 'pipe', 'pipe'] })
let stdout = ''
let stderr = ''
child.stdout.setEncoding('utf8')
child.stderr.setEncoding('utf8')
child.stdout.on('data', (chunk) => {
  stdout += chunk
})
child.stderr.on('data', (chunk) => {
  stderr += chunk
})

const browserTimeout = setTimeout(() => child.kill('SIGKILL'), 20_000)
const exitCode = await new Promise((resolveExit, reject) => {
  child.once('error', reject)
  child.once('close', (code) => resolveExit(code ?? 1))
})
clearTimeout(browserTimeout)

server.closeAllConnections()
await new Promise((resolveClose) => server.close(resolveClose))

if (exitCode !== 0 || !stdout.includes('data-status="pass"')) {
  process.stderr.write(`Browser smoke test failed with ${browser}.\n`)
  if (stderr.length > 0) process.stderr.write(stderr)
  if (stdout.length > 0) process.stderr.write(stdout)
  process.exit(1)
}

process.stdout.write(`browser smoke test passed with ${browser}\n`)
