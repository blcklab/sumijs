import { describe, expect, it } from 'vitest'
import { displayWidth, rowDisplayWidth } from '../../src/core/display-width.js'
import { gridFromStrings } from '../../src/core/grid.js'
import { renderText } from '../../src/text.js'
import type { SumiFont } from '../../src/types.js'

const wideFont: SumiFont = {
  name: 'wide-test',
  height: 1,
  horizontalLayout: 'fitted',
  glyphs: {
    A: ['A'],
    B: ['B'],
    '你': ['你'],
    '界': ['界'],
    ' ': [' '],
    '?': ['?'],
  },
}

describe('terminal display width', () => {
  it('counts combining marks, CJK, and emoji by terminal columns', () => {
    expect(displayWidth('A')).toBe(1)
    expect(displayWidth('e\u0301')).toBe(1)
    expect(displayWidth('你')).toBe(2)
    expect(displayWidth('©')).toBe(1)
    expect(displayWidth('©️')).toBe(2)
    expect(displayWidth('🌙')).toBe(2)
    expect(displayWidth('A你🌙')).toBe(5)
  })

  it('normalizes grid rows by visual columns instead of array length', () => {
    const grid = gridFromStrings(['你A', 'AAAA'], { source: 'text' })
    expect(grid.width).toBe(4)
    expect(rowDisplayWidth(grid.rows[0]!)).toBe(4)
    expect(grid.rows[0]?.length).toBe(3)
  })

  it('aligns and clips wide graphemes without cutting them in half', () => {
    const aligned = renderText('A你B', { font: wideFont, width: 6, align: 'right' })
    expect(aligned.width).toBe(6)
    expect(aligned.toPlainText({ preserveTrailingWhitespace: true })).toBe('  A你B')

    const centered = renderText('A你B', {
      font: wideFont,
      width: 2,
      align: 'center',
      overflow: 'clip',
    })
    expect(centered.width).toBe(2)
    expect(centered.toPlainText({ preserveTrailingWhitespace: true })).toBe('你')
  })

  it('keeps wide frame titles inside the visual border width', () => {
    const result = renderText('A', {
      font: wideFont,
      frame: { style: 'rounded', padding: { left: 3, right: 3 }, title: '界' },
    })
    const first = result.grid.rows[0]!
    expect(rowDisplayWidth(first)).toBe(result.width)
    expect(result.toPlainText()).toContain('界')
  })
})
