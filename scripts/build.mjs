import { spawnSync } from 'node:child_process'
import { access, chmod, cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { basename, dirname, join, relative, resolve } from 'node:path'

const root = process.cwd()
const temporaryRoot = resolve('.sumi-build')
const esmRoot = join(temporaryRoot, 'esm')
const cjsRoot = join(temporaryRoot, 'cjs')
const distRoot = resolve('dist')
const localTypeScript = resolve('node_modules/typescript/bin/tsc')

async function hasLocalTypeScript() {
  try {
    await access(localTypeScript)
    return true
  } catch {
    return false
  }
}

async function runTypeScript(project) {
  const local = await hasLocalTypeScript()
  const command = local ? process.execPath : process.platform === 'win32' ? 'tsc.cmd' : 'tsc'
  const args = local ? [localTypeScript, '-p', project] : ['-p', project]
  const result = spawnSync(command, args, { cwd: root, stdio: 'inherit', shell: false })
  if (result.error) throw result.error
  if (result.status !== 0) {
    throw new Error(`TypeScript build failed for ${project} with exit code ${result.status ?? 1}.`)
  }
}

async function walk(directory) {
  const files = []
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name)
    if (entry.isDirectory()) files.push(...(await walk(path)))
    else files.push(path)
  }
  return files
}

function rewriteCommonJSSpecifiers(content) {
  return content.replace(
    /(["'])(\.{1,2}\/[^"']+)\.js\1/gu,
    (_match, quote, specifier) => `${quote}${specifier}.cjs${quote}`,
  )
}

await rm(distRoot, { recursive: true, force: true })
await rm(temporaryRoot, { recursive: true, force: true })

try {
  await runTypeScript('tsconfig.build-esm.json')
  await runTypeScript('tsconfig.build-cjs.json')
  await cp(esmRoot, distRoot, { recursive: true })

  for (const source of await walk(cjsRoot)) {
    const sourceRelative = relative(cjsRoot, source)
    let destination
    if (source.endsWith('.d.ts')) {
      destination = join(
        distRoot,
        dirname(sourceRelative),
        `${basename(sourceRelative).slice(0, -5)}.d.cts`,
      )
    } else if (source.endsWith('.js')) {
      destination = join(distRoot, sourceRelative.slice(0, -3) + '.cjs')
    } else {
      continue
    }
    await mkdir(dirname(destination), { recursive: true })
    await writeFile(destination, rewriteCommonJSSpecifiers(await readFile(source, 'utf8')), 'utf8')
  }

  await chmod(join(distRoot, 'cli', 'main.js'), 0o755)
  const files = await walk(distRoot)
  process.stdout.write(
    `built dependency-free ESM, CommonJS, declarations, and CLI output (${files.length} files)\n`,
  )
} finally {
  await rm(temporaryRoot, { recursive: true, force: true })
}
