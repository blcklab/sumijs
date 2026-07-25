import type { AsciiCell } from '../types.js'

const MARK = /\p{Mark}/u
const EXTENDED_PICTOGRAPHIC = /\p{Extended_Pictographic}/u
const EMOJI_PRESENTATION = /\p{Emoji_Presentation}/u
const REGIONAL_INDICATOR = /\p{Regional_Indicator}/u

let segmenter: Intl.Segmenter | undefined

export function segmentGraphemes(value: string): string[] {
  if (typeof Intl.Segmenter === 'function') {
    segmenter ??= new Intl.Segmenter(undefined, { granularity: 'grapheme' })
    return Array.from(segmenter.segment(value), (part) => part.segment)
  }
  return Array.from(value)
}

function isControlCodePoint(codePoint: number): boolean {
  return codePoint <= 0x1f || (codePoint >= 0x7f && codePoint <= 0x9f)
}

function isZeroWidthCodePoint(codePoint: number, character: string): boolean {
  return (
    isControlCodePoint(codePoint) ||
    MARK.test(character) ||
    codePoint === 0x200b ||
    codePoint === 0x200c ||
    codePoint === 0x200d ||
    (codePoint >= 0xfe00 && codePoint <= 0xfe0f) ||
    (codePoint >= 0xe0100 && codePoint <= 0xe01ef)
  )
}

// Compact wcwidth-style range check based on the Unicode East Asian Width
// property. Keeping it internal avoids adding a runtime dependency.
function isWideCodePoint(codePoint: number): boolean {
  return (
    codePoint >= 0x1100 &&
    (codePoint <= 0x115f ||
      codePoint === 0x2329 ||
      codePoint === 0x232a ||
      (codePoint >= 0x2e80 && codePoint <= 0x303e) ||
      (codePoint >= 0x3040 && codePoint <= 0xa4cf && codePoint !== 0x303f) ||
      (codePoint >= 0xac00 && codePoint <= 0xd7a3) ||
      (codePoint >= 0xf900 && codePoint <= 0xfaff) ||
      (codePoint >= 0xfe10 && codePoint <= 0xfe19) ||
      (codePoint >= 0xfe30 && codePoint <= 0xfe6f) ||
      (codePoint >= 0xff00 && codePoint <= 0xff60) ||
      (codePoint >= 0xffe0 && codePoint <= 0xffe6) ||
      (codePoint >= 0x1b000 && codePoint <= 0x1b2ff) ||
      (codePoint >= 0x1f200 && codePoint <= 0x1f251) ||
      (codePoint >= 0x20000 && codePoint <= 0x3fffd))
  )
}

export function graphemeDisplayWidth(grapheme: string): number {
  if (grapheme.length === 0) return 0
  if (grapheme === '\t') return 4
  if (
    EMOJI_PRESENTATION.test(grapheme) ||
    REGIONAL_INDICATOR.test(grapheme) ||
    grapheme.includes('\ufe0f') ||
    (grapheme.includes('\u200d') && EXTENDED_PICTOGRAPHIC.test(grapheme))
  ) {
    return 2
  }

  let width = 0
  for (const character of Array.from(grapheme)) {
    const codePoint = character.codePointAt(0)
    if (codePoint === undefined || isZeroWidthCodePoint(codePoint, character)) continue
    width = Math.max(width, isWideCodePoint(codePoint) ? 2 : 1)
  }
  return width
}

export function displayWidth(value: string): number {
  return segmentGraphemes(value).reduce(
    (total, grapheme) => total + graphemeDisplayWidth(grapheme),
    0,
  )
}

export function cellDisplayWidth(cell: AsciiCell): number {
  return displayWidth(cell.character)
}

export function rowDisplayWidth(row: readonly AsciiCell[]): number {
  return row.reduce((total, item) => total + cellDisplayWidth(item), 0)
}

export function truncateToDisplayWidth(value: string, maximumWidth: number): string {
  if (maximumWidth <= 0) return ''
  let width = 0
  let output = ''
  for (const grapheme of segmentGraphemes(value)) {
    const next = graphemeDisplayWidth(grapheme)
    if (width + next > maximumWidth) break
    output += grapheme
    width += next
  }
  return output
}
