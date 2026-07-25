import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { renderText } from '../dist/text.js'
import { block } from '../dist/fonts/block.js'
import { mini } from '../dist/fonts/mini.js'
import { shadow } from '../dist/fonts/shadow.js'
import { slant } from '../dist/fonts/slant.js'
import { threeD } from '../dist/fonts/three-d.js'

const outputDirectory = new URL('../test/fixtures/font-visual/', import.meta.url)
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

await mkdir(outputDirectory, { recursive: true })

for (const [name, font] of fonts) {
  const destination = join(outputDirectory.pathname, `${name}.txt`)
  await writeFile(destination, renderFixture(name, font), 'utf8')
  process.stdout.write(`updated ${destination}\n`)
}
