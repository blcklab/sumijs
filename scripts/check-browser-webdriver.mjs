import { spawn, spawnSync } from 'node:child_process'
import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { extname, join, resolve, sep } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'

const root = process.cwd()
const availableOnly = process.argv.includes('--available-only')
const mimeTypes = new Map([
  ['.html', 'text/html; charset=utf-8'],
  ['.js', 'text/javascript; charset=utf-8'],
  ['.json', 'application/json; charset=utf-8'],
  ['.png', 'image/png'],
  ['.svg', 'image/svg+xml'],
  ['.txt', 'text/plain; charset=utf-8'],
])

function executableCandidates(environmentValue, executable) {
  return [
    environmentValue,
    environmentValue === undefined ? undefined : join(environmentValue, executable),
    executable,
  ].filter(Boolean)
}

function findExecutable(candidates) {
  return candidates.find((candidate) => {
    const result = spawnSync(candidate, ['--version'], { stdio: 'ignore', shell: false })
    return result.status === 0
  })
}

async function freePort() {
  const server = createServer()
  await new Promise((resolveListen, reject) => {
    server.once('error', reject)
    server.listen(0, '127.0.0.1', resolveListen)
  })
  const address = server.address()
  if (address === null || typeof address === 'string') throw new Error('Unable to allocate a port.')
  await new Promise((resolveClose) => server.close(resolveClose))
  return address.port
}

async function startStaticServer() {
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
    throw new Error('Unable to resolve the browser smoke server address.')
  }
  return { server, url: `http://127.0.0.1:${address.port}/test/browser/index.html` }
}

async function webdriverRequest(port, path, init = {}) {
  const response = await fetch(`http://127.0.0.1:${port}${path}`, {
    ...init,
    headers: { 'content-type': 'application/json', ...(init.headers ?? {}) },
  })
  const text = await response.text()
  const payload = text.length === 0 ? {} : JSON.parse(text)
  if (!response.ok || payload.value?.error) {
    throw new Error(
      `WebDriver request ${path} failed: ${payload.value?.message ?? response.statusText}`,
    )
  }
  return payload
}

async function waitForDriver(port, child, stderr) {
  const deadline = Date.now() + 15_000
  while (Date.now() < deadline) {
    if (child.exitCode !== null) {
      throw new Error(`WebDriver exited before startup.\n${stderr.value}`)
    }
    try {
      await webdriverRequest(port, '/status')
      return
    } catch {
      await delay(150)
    }
  }
  throw new Error(`Timed out waiting for WebDriver.\n${stderr.value}`)
}

const browserDefinitions = [
  {
    name: 'chrome',
    executable: findExecutable(
      executableCandidates(
        process.env.SUMIJS_CHROMEDRIVER_BIN ?? process.env.CHROMEWEBDRIVER,
        'chromedriver',
      ),
    ),
    driverArguments: (port) => [`--port=${port}`, '--allowed-ips='],
    capabilities: {
      browserName: 'chrome',
      'goog:chromeOptions': {
        args: ['--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage'],
      },
    },
  },
  {
    name: 'firefox',
    executable: findExecutable(
      executableCandidates(
        process.env.SUMIJS_GECKODRIVER_BIN ?? process.env.GECKOWEBDRIVER,
        'geckodriver',
      ),
    ),
    driverArguments: (port) => ['--port', String(port)],
    capabilities: {
      browserName: 'firefox',
      'moz:firefoxOptions': { args: ['-headless'] },
    },
  },
]

const missing = browserDefinitions.filter((browser) => browser.executable === undefined)
if (!availableOnly && missing.length > 0) {
  throw new Error(
    `Missing browser drivers: ${missing.map((browser) => browser.name).join(', ')}. ` +
      'Install ChromeDriver and Geckodriver or use --available-only.',
  )
}
const selected = browserDefinitions.filter((browser) => browser.executable !== undefined)
if (selected.length === 0) throw new Error('No supported WebDriver executable was found.')

const { server, url } = await startStaticServer()
const passed = []
try {
  for (const browser of selected) {
    const port = await freePort()
    const child = spawn(browser.executable, browser.driverArguments(port), {
      stdio: ['ignore', 'pipe', 'pipe'],
      shell: false,
    })
    const stderr = { value: '' }
    child.stderr.setEncoding('utf8')
    child.stderr.on('data', (chunk) => {
      stderr.value += chunk
    })
    let sessionId
    try {
      await waitForDriver(port, child, stderr)
      const created = await webdriverRequest(port, '/session', {
        method: 'POST',
        body: JSON.stringify({ capabilities: { alwaysMatch: browser.capabilities } }),
      })
      sessionId = created.value?.sessionId ?? created.sessionId
      if (typeof sessionId !== 'string') throw new Error('WebDriver did not return a session ID.')
      await webdriverRequest(port, `/session/${sessionId}/url`, {
        method: 'POST',
        body: JSON.stringify({ url }),
      })

      const deadline = Date.now() + 20_000
      let lastStatus = 'running'
      let lastText = ''
      while (Date.now() < deadline) {
        const result = await webdriverRequest(port, `/session/${sessionId}/execute/sync`, {
          method: 'POST',
          body: JSON.stringify({
            script:
              'return { status: document.body.dataset.status, ' +
              'text: document.querySelector("#status")?.textContent ?? "" }',
            args: [],
          }),
        })
        lastStatus = result.value?.status ?? 'running'
        lastText = result.value?.text ?? ''
        if (lastStatus === 'pass') break
        if (lastStatus === 'fail') throw new Error(`${browser.name} smoke failed: ${lastText}`)
        await delay(100)
      }
      if (lastStatus !== 'pass') {
        throw new Error(`${browser.name} smoke timed out with status ${lastStatus}: ${lastText}`)
      }
      passed.push(browser.name)
    } finally {
      if (sessionId !== undefined) {
        try {
          await webdriverRequest(port, `/session/${sessionId}`, { method: 'DELETE' })
        } catch {
          // The driver process is terminated below even when session cleanup fails.
        }
      }
      child.kill('SIGTERM')
      await Promise.race([
        new Promise((resolveExit) => child.once('close', resolveExit)),
        delay(2_000).then(() => child.kill('SIGKILL')),
      ])
    }
  }
} finally {
  server.closeAllConnections()
  await new Promise((resolveClose) => server.close(resolveClose))
}

process.stdout.write(`browser WebDriver smoke tests passed: ${passed.join(', ')}\n`)
