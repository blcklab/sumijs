import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { gzipSync } from 'node:zlib'

const checks = [
  { name: 'Text entry', file: 'dist/text.js', limit: 18_000 },
  { name: 'Block font', file: 'dist/fonts/block.js', limit: 9_000 },
  { name: 'Image core', file: 'dist/image.js', limit: 22_000 },
  { name: 'Browser image adapter', file: 'dist/image/browser.js', limit: 5_000 },
  { name: 'Node image adapter', file: 'dist/image/node.js', limit: 5_000 },
  { name: 'Root convenience entry', file: 'dist/index.js', limit: 45_000 },
]

const IMPORT_PATTERN =
  /(?:import|export)\s+(?:[^'"()]*?\s+from\s+)?["'](\.{1,2}\/[^"']+)["']|import\(\s*["'](\.{1,2}\/[^"']+)["']\s*\)/gu

async function moduleGraph(entry) {
  const visited = new Set()
  const contents = []

  async function visit(file) {
    const absolute = resolve(file)
    if (visited.has(absolute)) return
    visited.add(absolute)
    const content = await readFile(absolute, 'utf8')
    contents.push(`// ${absolute}\n${content}`)
    for (const match of content.matchAll(IMPORT_PATTERN)) {
      const specifier = match[1] ?? match[2]
      if (specifier === undefined) continue
      await visit(resolve(dirname(absolute), specifier))
    }
  }

  await visit(entry)
  return contents.join('\n')
}

for (const check of checks) {
  const content = await moduleGraph(check.file)
  const gzipBytes = gzipSync(content, { level: 9 }).byteLength
  assert.ok(
    gzipBytes <= check.limit,
    `${check.name} is ${gzipBytes} bytes gzip, exceeding ${check.limit} bytes.`,
  )
  process.stdout.write(`${check.name}: ${gzipBytes} bytes gzip\n`)
}
