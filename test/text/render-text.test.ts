import { describe, expect, it } from 'vitest'
import { mini } from '../../src/fonts/mini.js'
import { slant } from '../../src/fonts/slant.js'
import { renderText } from '../../src/text.js'
import { builtInFonts, listFonts } from '../../src/fonts/registry.js'

describe('renderText', () => {
  it('renders every built-in font deterministically', () => {
    for (const font of listFonts()) {
      const selected = builtInFonts[font]
      const first = renderText('SUMI', { font: selected }).toPlainText()
      const second = renderText('SUMI', { font: selected }).toPlainText()
      expect(first).toBe(second)
      expect(first.length).toBeGreaterThan(0)
    }
  })

  it('uses readable full spacing by default for built-in fonts', () => {
    for (const font of listFonts()) {
      const selected = builtInFonts[font]
      const singleWidth = renderText('A', { font: selected }).width
      const pairWidth = renderText('AA', { font: selected }).width
      expect(pairWidth).toBeGreaterThan(singleWidth * 2)
    }
  })

  it('preserves visible word separators in every layout', () => {
    for (const layout of ['full', 'fitted', 'smushed'] as const) {
      const joined = renderText('AA', { layout }).width
      const separated = renderText('A A', { layout }).width
      expect(separated).toBeGreaterThan(joined)
    }
  })

  it('ships a compact three-row mini font', () => {
    const result = renderText('MINI', { font: mini })
    expect(result.height).toBe(3)
    expect(result.toPlainText()).toContain('█')
  })

  it('keeps slant glyph rows normalized and readable', () => {
    const result = renderText('SLANT', { font: slant })
    expect(result.height).toBe(5)
    expect(result.grid.rows.every((row) => row.length === result.width)).toBe(true)
  })

  it('preserves explicit multiline input', () => {
    const result = renderText('A\nB', { font: 'block', lineSpacing: 1, trim: false })
    expect(result.height).toBe(11)
  })

  it('makes layout modes observably different', () => {
    const full = renderText('AV', { layout: 'full' }).toPlainText()
    const fitted = renderText('AV', { layout: 'fitted' }).toPlainText()
    const smushed = renderText('AV', { layout: 'smushed' }).toPlainText()
    expect(full).not.toBe(fitted)
    expect(fitted).not.toBe(smushed)
  })

  it('wraps at input word boundaries without splitting glyph rows', () => {
    const result = renderText('A B', { width: 8, overflow: 'wrap' })
    expect(result.width).toBe(8)
    expect(result.height).toBe(10)
  })

  it('supports alignment, clipping, and frames', () => {
    const result = renderText('A', {
      width: 20,
      align: 'center',
      overflow: 'clip',
      frame: { style: 'rounded', padding: 1, title: 'Sumi' },
    })
    expect(result.width).toBe(20)
    expect(result.toPlainText()).toContain('Sumi')
    expect(result.toPlainText()).toContain('╭')
  })

  it('rejects incomplete custom frame characters', () => {
    expect(() =>
      renderText('A', {
        frame: {
          style: {
            topLeft: '+',
          } as never,
        },
      }),
    ).toThrow()
  })

  it('clips from the side selected by alignment', () => {
    const left = renderText('AB', { width: 5, align: 'left', overflow: 'clip' }).toPlainText()
    const right = renderText('AB', { width: 5, align: 'right', overflow: 'clip' }).toPlainText()
    const center = renderText('AB', { width: 5, align: 'center', overflow: 'clip' }).toPlainText()
    expect(left).not.toBe(right)
    expect(center).not.toBe(left)
  })

  it('renders built-in lowercase glyphs without converting them to uppercase', () => {
    const lowercase = renderText('scriptoria').toPlainText()
    const uppercase = renderText('SCRIPTORIA').toPlainText()
    expect(lowercase).not.toBe(uppercase)
    expect(lowercase.length).toBeGreaterThan(0)
  })

  it('handles Unicode and fallback glyphs without splitting surrogate pairs', () => {
    const result = renderText('A🌙B').toPlainText()
    expect(result.length).toBeGreaterThan(0)
  })

  it('normalizes CRLF input', () => {
    expect(renderText('A\r\nB').toPlainText()).toBe(renderText('A\nB').toPlainText())
  })
})
