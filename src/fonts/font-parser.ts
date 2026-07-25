import { segmentGraphemes } from '../core/display-width.js'
import { SumiError } from '../core/errors.js'
import type { SumiFont, TextLayout } from '../types.js'

const FIRST_CODE_POINT = 32
const LAST_CODE_POINT = 126
const LEGACY_GERMAN_CODE_POINTS = [0x00c4, 0x00d6, 0x00dc, 0x00e4, 0x00f6, 0x00fc, 0x00df]
const HORIZONTAL_RULE_MASK = 0x3f
const HORIZONTAL_FITTING = 0x40
const HORIZONTAL_SMUSHING = 0x80

function removeEndMark(line: string, endMark: string, finalLine: boolean): string {
  let value = line
  const count = finalLine ? 2 : 1
  for (let index = 0; index < count && value.endsWith(endMark); index += 1) {
    value = value.slice(0, -endMark.length)
  }
  return value
}

function layoutFromHeader(oldLayout: number, fullLayout: number | undefined): TextLayout {
  if (fullLayout !== undefined) {
    if ((fullLayout & HORIZONTAL_SMUSHING) !== 0) return 'smushed'
    if ((fullLayout & HORIZONTAL_FITTING) !== 0) return 'fitted'
    return 'full'
  }
  if (oldLayout === -1) return 'full'
  if (oldLayout === 0) return 'fitted'
  return 'smushed'
}

function smushRulesFromHeader(oldLayout: number, fullLayout: number | undefined): number {
  if (fullLayout !== undefined) return fullLayout & HORIZONTAL_RULE_MASK
  return oldLayout > 0 ? oldLayout & HORIZONTAL_RULE_MASK : 0
}

function parseCodeTag(value: string): number | undefined {
  const token = value.trim().split(/\s+/u)[0]
  if (token === undefined || token.length === 0) return undefined
  let codePoint: number
  if (/^[+-]?0x[\da-f]+$/iu.test(token)) {
    const sign = token.startsWith('-') ? -1 : 1
    codePoint = sign * Number.parseInt(token.replace(/^[+-]?0x/iu, ''), 16)
  } else if (/^[+-]?0[0-7]+$/u.test(token)) {
    const sign = token.startsWith('-') ? -1 : 1
    codePoint = sign * Number.parseInt(token.replace(/^[+-]?0/u, ''), 8)
  } else if (/^[+-]?\d+$/u.test(token)) {
    codePoint = Number.parseInt(token, 10)
  } else {
    return undefined
  }
  return Number.isInteger(codePoint) && codePoint >= 0 && codePoint <= 0x10ffff
    ? codePoint
    : undefined
}

export function parseFont(source: string, name = 'custom'): SumiFont {
  const lines = source.replaceAll('\r\n', '\n').replaceAll('\r', '\n').split('\n')
  const header = lines[0]
  if (header === undefined || !header.startsWith('flf2a') || header.length < 6) {
    throw new SumiError('MALFORMED_FONT', 'The font must start with a valid FIGlet flf2a header.')
  }

  const hardblank = header[5]!
  const rawFields = header.slice(6).trim().split(/\s+/u)
  if (rawFields.length < 5 || rawFields.some((field) => !/^-?\d+$/u.test(field))) {
    throw new SumiError('MALFORMED_FONT', 'The FIGlet header contains invalid numeric fields.')
  }
  const fields = rawFields.map(Number)
  const [
    height,
    baseline,
    maxLength,
    oldLayout,
    commentLines,
    printDirection,
    fullLayout,
    codetagCount,
  ] = fields
  if (
    !Number.isInteger(height) ||
    (height ?? 0) <= 0 ||
    !Number.isInteger(baseline) ||
    (baseline ?? 0) < 0 ||
    (baseline ?? 0) > (height ?? 0) ||
    !Number.isInteger(maxLength) ||
    (maxLength ?? 0) <= 0 ||
    !Number.isInteger(oldLayout) ||
    (oldLayout ?? -2) < -1 ||
    !Number.isInteger(commentLines) ||
    (commentLines ?? 0) < 0 ||
    (printDirection !== undefined && printDirection !== 0 && printDirection !== 1) ||
    (fullLayout !== undefined && (!Number.isInteger(fullLayout) || fullLayout < 0)) ||
    (codetagCount !== undefined && (!Number.isInteger(codetagCount) || codetagCount < 0))
  ) {
    throw new SumiError('MALFORMED_FONT', 'The FIGlet header contains invalid layout metadata.')
  }

  const glyphs: Record<string, readonly string[]> = {}
  let cursor = 1 + (commentLines ?? 0)
  let endMark: string | undefined

  const readGlyph = (codePoint: number): void => {
    const glyphLines = lines.slice(cursor, cursor + height!)
    if (glyphLines.length !== height || glyphLines.some((line) => line === undefined)) {
      throw new SumiError('MALFORMED_FONT', `Font data ended while reading character ${codePoint}.`)
    }
    if (endMark === undefined) {
      const finalGrapheme = segmentGraphemes(glyphLines[0] ?? '').at(-1)
      if (finalGrapheme === undefined || finalGrapheme.length === 0) {
        throw new SumiError('MALFORMED_FONT', `Character ${codePoint} is missing an end marker.`)
      }
      endMark = finalGrapheme
    }
    if (glyphLines.some((line) => !line.endsWith(endMark!))) {
      throw new SumiError(
        'MALFORMED_FONT',
        `Character ${codePoint} does not use the font's end marker consistently.`,
      )
    }
    glyphs[String.fromCodePoint(codePoint)] = Object.freeze(
      glyphLines.map((line, index) => removeEndMark(line, endMark!, index === height! - 1)),
    )
    cursor += height!
  }

  for (let codePoint = FIRST_CODE_POINT; codePoint <= LAST_CODE_POINT; codePoint += 1) {
    readGlyph(codePoint)
  }

  // Older FIGlet fonts store seven German glyphs directly after ASCII without
  // code tags. Newer fonts can instead proceed directly to tagged glyphs.
  const nextMeaningful = (): string | undefined => {
    while (cursor < lines.length && (lines[cursor] ?? '').trim().length === 0) cursor += 1
    return lines[cursor]
  }
  const possibleLegacy = nextMeaningful()
  if (possibleLegacy !== undefined && parseCodeTag(possibleLegacy) === undefined) {
    for (const codePoint of LEGACY_GERMAN_CODE_POINTS) readGlyph(codePoint)
  }

  let parsedTags = 0
  while (
    nextMeaningful() !== undefined &&
    (codetagCount === undefined || parsedTags < codetagCount)
  ) {
    const tagLine = lines[cursor]!
    const codePoint = parseCodeTag(tagLine)
    if (codePoint === undefined) {
      throw new SumiError('MALFORMED_FONT', `Invalid FIGlet code tag: ${tagLine}`)
    }
    cursor += 1
    readGlyph(codePoint)
    parsedTags += 1
  }
  if (codetagCount !== undefined && parsedTags !== codetagCount) {
    throw new SumiError(
      'MALFORMED_FONT',
      `Expected ${codetagCount} code-tagged glyphs but found ${parsedTags}.`,
    )
  }

  return Object.freeze({
    name,
    height: height!,
    baseline: baseline!,
    hardblank,
    horizontalLayout: layoutFromHeader(oldLayout!, fullLayout),
    horizontalSmushRules: smushRulesFromHeader(oldLayout!, fullLayout),
    printDirection: (printDirection ?? 0) as 0 | 1,
    glyphs: Object.freeze(glyphs),
  })
}

export async function loadFontFromURL(
  url: string | URL,
  options: { readonly fetch?: typeof globalThis.fetch; readonly name?: string } = {},
): Promise<SumiFont> {
  const fetcher = options.fetch ?? globalThis.fetch
  if (typeof fetcher !== 'function') {
    throw new SumiError(
      'UNSUPPORTED_INPUT',
      'No fetch implementation is available to load the font URL.',
    )
  }
  let response: Response
  try {
    response = await fetcher(url)
  } catch (error) {
    throw new SumiError('MALFORMED_FONT', 'Unable to load the font URL.', undefined, error)
  }
  if (!response.ok)
    throw new SumiError('MALFORMED_FONT', `Unable to load font: HTTP ${response.status}.`)
  return parseFont(await response.text(), options.name ?? String(url))
}
