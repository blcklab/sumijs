import { graphemeDisplayWidth, segmentGraphemes } from '../core/display-width.js'
import { FIGLET_HARDBLANK } from './figlet.js'
import type { TextLayout } from '../types.js'

const EQUAL_RULE = 1
const UNDERSCORE_RULE = 2
const HIERARCHY_RULE = 4
const OPPOSITE_PAIR_RULE = 8
const BIG_X_RULE = 16
const HARDBLANK_RULE = 32
const DEFAULT_SMUSH_RULES =
  EQUAL_RULE | UNDERSCORE_RULE | HIERARCHY_RULE | OPPOSITE_PAIR_RULE | BIG_X_RULE

function leadingSpaces(value: string): number {
  let count = 0
  for (const character of segmentGraphemes(value)) {
    if (character !== ' ') break
    count += 1
  }
  return count
}

function trailingSpaces(value: string): number {
  let count = 0
  for (const character of segmentGraphemes(value).reverse()) {
    if (character !== ' ') break
    count += 1
  }
  return count
}

function isBlankGlyph(glyph: readonly string[]): boolean {
  return glyph.every((row) => row.trim().length === 0)
}

function smush(left: string, right: string, rules: number): string | undefined {
  if (left === ' ') return right
  if (right === ' ') return left
  if (left === FIGLET_HARDBLANK || right === FIGLET_HARDBLANK) {
    return (rules & HARDBLANK_RULE) !== 0 &&
      left === FIGLET_HARDBLANK &&
      right === FIGLET_HARDBLANK
      ? FIGLET_HARDBLANK
      : undefined
  }
  if (graphemeDisplayWidth(left) !== 1 || graphemeDisplayWidth(right) !== 1) return undefined

  // FIGlet's universal smushing is used when smushing is enabled without
  // controlled rules. The right character wins, except for the ambiguous ||.
  if (rules === 0) return left === '|' && right === '|' ? undefined : right
  if ((rules & EQUAL_RULE) !== 0 && left === right) return left

  const hierarchyGroups = ['|', '/\\', '[]', '{}', '()', '<>']
  const hierarchy = hierarchyGroups.join('')
  if ((rules & UNDERSCORE_RULE) !== 0) {
    if (left === '_' && hierarchy.includes(right)) return right
    if (right === '_' && hierarchy.includes(left)) return left
  }
  if ((rules & HIERARCHY_RULE) !== 0) {
    const leftIndex = hierarchyGroups.findIndex((group) => group.includes(left))
    const rightIndex = hierarchyGroups.findIndex((group) => group.includes(right))
    if (leftIndex >= 0 && rightIndex >= 0 && leftIndex !== rightIndex) {
      return leftIndex > rightIndex ? left : right
    }
  }
  if (
    (rules & OPPOSITE_PAIR_RULE) !== 0 &&
    '[]{}()<>'.includes(left) &&
    '[]{}()<>'.includes(right)
  ) {
    return '|'
  }
  if ((rules & BIG_X_RULE) !== 0) {
    if (left === '/' && right === '\\') return '|'
    if (left === '\\' && right === '/') return 'Y'
    if (left === '>' && right === '<') return 'X'
  }
  return undefined
}

function canOverlap(
  left: readonly string[],
  right: readonly string[],
  overlap: number,
  rules: number,
): boolean {
  for (let row = 0; row < left.length; row += 1) {
    const a = segmentGraphemes(left[row] ?? '')
    const b = segmentGraphemes(right[row] ?? '')
    for (let index = 0; index < overlap; index += 1) {
      const leftCharacter = a[a.length - overlap + index] ?? ' '
      const rightCharacter = b[index] ?? ' '
      if (smush(leftCharacter, rightCharacter, rules) === undefined) return false
    }
  }
  return true
}

function fittedOverlap(left: readonly string[], right: readonly string[]): number {
  let available = Number.POSITIVE_INFINITY
  for (let row = 0; row < left.length; row += 1) {
    available = Math.min(
      available,
      trailingSpaces(left[row] ?? '') + leadingSpaces(right[row] ?? ''),
    )
  }
  return Number.isFinite(available) ? Math.max(0, available - 1) : 0
}

function mergeRows(
  left: readonly string[],
  right: readonly string[],
  overlap: number,
  rules: number,
): string[] {
  return left.map((leftRow, row) => {
    const rightRow = right[row] ?? ''
    if (overlap === 0) return leftRow + rightRow
    const leftCharacters = segmentGraphemes(leftRow)
    const rightCharacters = segmentGraphemes(rightRow)
    const prefix = leftCharacters.slice(0, Math.max(0, leftCharacters.length - overlap))
    const merged: string[] = []
    for (let index = 0; index < overlap; index += 1) {
      const a = leftCharacters[leftCharacters.length - overlap + index] ?? ' '
      const b = rightCharacters[index] ?? ' '
      merged.push(smush(a, b, rules) ?? a)
    }
    return [...prefix, ...merged, ...rightCharacters.slice(overlap)].join('')
  })
}

export function joinGlyphs(
  glyphs: readonly (readonly string[])[],
  layout: TextLayout,
  letterSpacing: number,
  smushRules = DEFAULT_SMUSH_RULES,
): string[] {
  if (glyphs.length === 0) return []
  let output = [...glyphs[0]!]
  let previousWasBlank = isBlankGlyph(glyphs[0]!)

  for (const glyph of glyphs.slice(1)) {
    const currentIsBlank = isBlankGlyph(glyph)

    // Word separators are semantic spacing. Never let fitted or smushed layout
    // consume them, otherwise "HELLO WORLD" becomes visually indistinguishable
    // from "HELLOWORLD".
    if (previousWasBlank || currentIsBlank) {
      output = mergeRows(output, glyph, 0, smushRules)
      previousWasBlank = currentIsBlank
      continue
    }

    if (layout === 'full') {
      output = mergeRows(
        output,
        glyph.map((row) => `${' '.repeat(letterSpacing + 1)}${row}`),
        0,
        smushRules,
      )
      previousWasBlank = false
      continue
    }

    const fitted = fittedOverlap(output, glyph)
    let overlap = Math.max(0, fitted - letterSpacing)
    if (layout === 'smushed') {
      const candidate = overlap + 1
      if (canOverlap(output, glyph, candidate, smushRules)) overlap = candidate
    }
    output = mergeRows(output, glyph, overlap, smushRules)
    previousWasBlank = false
  }
  return output
}
