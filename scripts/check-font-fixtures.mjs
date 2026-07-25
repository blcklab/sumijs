import { readFile } from 'node:fs/promises'
import { renderText } from '../dist/text.js'
import { block } from '../dist/fonts/block.js'
import { mini } from '../dist/fonts/mini.js'
import { shadow } from '../dist/fonts/shadow.js'
import { slant } from '../dist/fonts/slant.js'
import { threeD } from '../dist/fonts/three-d.js'

const layouts = ['full', 'fitted', 'smushed']
const samples = [
  ['words', 'SUMI JS'],
  ['alphabet', 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'],
  ['numbers', '0123456789'],
  ['punctuation', '!?.,:;+-=_/\\()[]<>#@&%*|'],
]
const fonts = [
  ['block', block],
  ['slant', slant],
  ['mini', mini],
  ['shadow', shadow],
  ['three-d', threeD],
]

function renderFixture(name, font) {
  const sections = [`# ${name.toUpperCase()} VISUAL REGRESSION`]

  for (const layout of layouts) {
    sections.push(`\n## ${layout.toUpperCase()}`)
    for (const [label, input] of samples) {
      const output = renderText(input, {
        font,
        layout,
        trim: false,
      }).toPlainText({ preserveTrailingWhitespace: true })
      sections.push(`\n[${label}: ${input}]\n${output}`)
    }
  }

  return `${sections.join('\n')}\n`
}

let failures = 0

for (const [name, font] of fonts) {
  const fixtureUrl = new URL(`../test/fixtures/font-visual/${name}.txt`, import.meta.url)
  const expected = await readFile(fixtureUrl, 'utf8')
  const actual = renderFixture(name, font)

  if (actual !== expected) {
    failures += 1
    process.stderr.write(
      `${name} font output changed. Review it, then run ` +
        `npm run fixtures:fonts:update when the change is intentional.\n`,
    )
  } else {
    process.stdout.write(`font fixture ok: ${name}\n`)
  }
}

if (failures > 0) process.exitCode = 1
