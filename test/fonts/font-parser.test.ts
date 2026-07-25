import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { parseFont } from '../../src/fonts/font-parser.js'
import { renderText } from '../../src/text.js'

function fixture(name: string): string {
  return readFileSync(new URL(`../fixtures/fonts/${name}`, import.meta.url), 'utf8')
}

function tinyFiglet(): string {
  const header = 'flf2a$ 1 1 3 0 0'
  const glyphs: string[] = []
  for (let code = 32; code <= 126; code += 1) {
    const char = String.fromCodePoint(code)
    glyphs.push(`${char === ' ' ? '$' : char}@@`)
  }
  return [header, ...glyphs].join('\n')
}

describe('parseFont', () => {
  it('parses a FIGlet-compatible font string', () => {
    const font = parseFont(tinyFiglet(), 'tiny')
    expect(font.name).toBe('tiny')
    expect(font.height).toBe(1)
    expect(font.glyphs.A?.[0]).toBe('A')
    expect(font.horizontalLayout).toBe('fitted')
  })

  it('parses code-tagged Unicode glyphs and full-layout metadata', () => {
    const font = parseFont(fixture('tiny-extended.flf'), 'extended')
    expect(font.glyphs['★']?.[0]).toBe('★')
    expect(font.horizontalLayout).toBe('fitted')
    expect(font.horizontalSmushRules).toBe(0)
  })

  it('parses legacy German glyphs', () => {
    const font = parseFont(fixture('tiny-legacy-german.flf'), 'legacy')
    expect(font.glyphs['Ä']?.[0]).toBe('Ä')
    expect(font.glyphs['ß']?.[0]).toBe('ß')
    expect(font.horizontalLayout).toBe('full')
  })

  it('honors right-to-left print direction', () => {
    const font = parseFont(fixture('tiny-rtl.flf'), 'rtl')
    expect(font.printDirection).toBe(1)
    expect(renderText('AB', { font }).toPlainText()).toBe('BA')
  })

  it('applies controlled hardblank smushing', () => {
    const withRule = {
      name: 'hardblank',
      height: 1,
      hardblank: '$',
      horizontalLayout: 'smushed' as const,
      horizontalSmushRules: 32,
      glyphs: { A: ['$'], ' ': ['$'], '?': ['?'] },
    }
    const withoutRule = { ...withRule, horizontalSmushRules: 0 }
    expect(
      renderText('AA', { font: withRule, trim: false }).toPlainText({
        preserveTrailingWhitespace: true,
      }),
    ).toBe(' ')
    expect(
      renderText('AA', { font: withoutRule, trim: false }).toPlainText({
        preserveTrailingWhitespace: true,
      }),
    ).toBe('  ')
  })

  it('rejects malformed and inconsistent data descriptively', () => {
    expect(() => parseFont('not-a-font')).toThrow()
    expect(() => parseFont(tinyFiglet().replace('A@@', 'A##'))).toThrow()
    expect(() => parseFont(tinyFiglet().replace(' 0 0', ' -2 0'))).toThrow()
  })
})
