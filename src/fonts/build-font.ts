import { GLYPH_PATTERNS } from './glyph-patterns.js'
import type { SumiFont, TextLayout } from '../types.js'

interface BuildFontOptions {
  readonly name: string
  readonly layout?: TextLayout
  readonly transform: (rows: readonly string[], character: string) => readonly string[]
}

function normalizeRows(rows: readonly string[]): readonly string[] {
  const width = rows.reduce((maximum, row) => Math.max(maximum, Array.from(row).length), 0)
  return Object.freeze(rows.map((row) => row.padEnd(width)))
}

export function buildFont(options: BuildFontOptions): SumiFont {
  const glyphs: Record<string, readonly string[]> = {}
  let height: number | undefined

  for (const [character, rows] of Object.entries(GLYPH_PATTERNS)) {
    const transformed = normalizeRows(options.transform(rows, character))
    height ??= transformed.length
    if (transformed.length !== height) {
      throw new TypeError(
        `Built-in font "${options.name}" produced inconsistent glyph heights for "${character}".`,
      )
    }
    glyphs[character] = transformed
  }

  return Object.freeze({
    name: options.name,
    height: height ?? 0,
    horizontalLayout: options.layout ?? 'full',
    glyphs: Object.freeze(glyphs),
  })
}

export function replaceInk(rows: readonly string[], ink: string): readonly string[] {
  return rows.map((row) => row.replaceAll('#', ink))
}
