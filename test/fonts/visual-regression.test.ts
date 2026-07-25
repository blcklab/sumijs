import { readFile } from 'node:fs/promises'
import { describe, expect, it } from 'vitest'
import { block } from '../../src/fonts/block.js'
import { mini } from '../../src/fonts/mini.js'
import { shadow } from '../../src/fonts/shadow.js'
import { slant } from '../../src/fonts/slant.js'
import { threeD } from '../../src/fonts/three-d.js'
import { renderText } from '../../src/text.js'
import type { SumiFont, TextLayout } from '../../src/types.js'

const layouts = ['full', 'fitted', 'smushed'] as const satisfies readonly TextLayout[]
const samples = [
  ['words', 'SUMI JS'],
  ['alphabet', 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'],
  ['numbers', '0123456789'],
  ['punctuation', '!?.,:;+-=_/\\()[]<>#@&%*|'],
] as const
const fonts = [
  ['block', block],
  ['slant', slant],
  ['mini', mini],
  ['shadow', shadow],
  ['three-d', threeD],
] as const satisfies readonly (readonly [string, SumiFont])[]

function renderFixture(name: string, font: SumiFont): string {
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

describe('built-in font visual regressions', () => {
  for (const [name, font] of fonts) {
    it(`${name} matches its reviewed fixture`, async () => {
      const fixtureUrl = new URL(`../fixtures/font-visual/${name}.txt`, import.meta.url)
      const expected = await readFile(fixtureUrl, 'utf8')
      expect(renderFixture(name, font)).toBe(expected)
    })
  }
})
