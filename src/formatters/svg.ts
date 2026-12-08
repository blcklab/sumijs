import { colorToHex } from '../core/colors.js'
import { cellDisplayWidth } from '../core/display-width.js'
import { SumiError } from '../core/errors.js'
import { escapeAttribute, escapeText } from './escape.js'
import type { AsciiCell, AsciiGrid, SVGFormatOptions } from '../types.js'

function validateNumber(value: number, name: string): void {
  if (!Number.isFinite(value) || value <= 0) {
    throw new SumiError('INVALID_OPTIONS', `${name} must be a finite number greater than zero.`)
  }
}

function styleKey(cell: AsciiCell): string {
  return [
    cell.foreground ?? '',
    cell.background ?? '',
    cell.bold ?? '',
    cell.dim ?? '',
    cell.italic ?? '',
    cell.underline ?? '',
  ].join('|')
}

function attrs(cell: AsciiCell): string {
  const values: string[] = []
  if (cell.foreground !== undefined) values.push(`fill="${escapeAttribute(cell.foreground)}"`)
  if (cell.bold === true) values.push('font-weight="700"')
  if (cell.dim === true) values.push('opacity="0.7"')
  if (cell.italic === true) values.push('font-style="italic"')
  if (cell.underline === true) values.push('text-decoration="underline"')
  return values.join(' ')
}

// Use integer half-row coordinates. A single scale transform establishes the
// cell dimensions without rounding adjacent block edges independently.
function blockRows(grid: AsciiGrid): string {
  const backgrounds: string[] = []
  const foregrounds: string[] = []
  for (const [y, row] of grid.rows.entries()) {
    let x = 0
    for (const cell of row) {
      const glyph = cell.character
      if (glyph !== ' ' && glyph !== '█' && glyph !== '▀' && glyph !== '▄') {
        throw new SumiError(
          'INVALID_OPTIONS',
          'SVG blocks mode supports only spaces, full blocks and vertical half blocks.',
        )
      }
      if (cellDisplayWidth(cell) !== 1 || cell.bold || cell.italic || cell.underline) {
        throw new SumiError(
          'INVALID_OPTIONS',
          'SVG blocks mode requires single-column cells without bold, italic or underline.',
        )
      }
      const top = y * 2
      if (cell.background !== undefined) {
        backgrounds.push(
          `<rect x="${x}" y="${top}" width="1" height="2" fill="${colorToHex(cell.background)}"/>`,
        )
      }
      if (glyph !== ' ') {
        const fill = cell.foreground === undefined ? '#000000' : colorToHex(cell.foreground)
        const opacity = cell.dim === true ? ' opacity="0.7"' : ''
        foregrounds.push(
          `<rect x="${x}" y="${top + (glyph === '▄' ? 1 : 0)}" width="1" height="${glyph === '█' ? 2 : 1}" fill="${fill}"${opacity}/>`,
        )
      }
      x += 1
    }
  }
  return backgrounds.join('') + foregrounds.join('')
}

export function formatSVG(grid: AsciiGrid, options: SVGFormatOptions = {}): string {
  const mode = options.mode ?? 'text'
  if (mode !== 'text' && mode !== 'blocks')
    throw new SumiError('INVALID_OPTIONS', 'Unsupported SVG rendering mode.')
  const fontSize = options.fontSize ?? 16
  const lineHeight = options.lineHeight ?? 1.2
  const letterSpacing = options.letterSpacing ?? 0
  validateNumber(fontSize, 'fontSize')
  validateNumber(lineHeight, 'lineHeight')
  if (!Number.isFinite(letterSpacing))
    throw new SumiError('INVALID_OPTIONS', 'letterSpacing must be finite.')
  const characterWidth = fontSize * 0.62 + letterSpacing
  const rowHeight = fontSize * lineHeight
  const width = Math.max(1, grid.width * characterWidth)
  const height = Math.max(rowHeight, grid.height * rowHeight)
  const family = options.fontFamily ?? 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace'
  const title = options.title === undefined ? '' : `<title>${escapeText(options.title)}</title>`
  const description =
    options.description === undefined ? '' : `<desc>${escapeText(options.description)}</desc>`
  const label = options.ariaLabel ?? options.title ?? grid.metadata.accessibleText ?? 'ASCII art'
  const background =
    options.background === undefined || options.background === 'transparent'
      ? ''
      : `<rect width="100%" height="100%" fill="${escapeAttribute(colorToHex(options.background))}"/>`
  if (mode === 'blocks') {
    validateNumber(characterWidth, 'characterWidth')
    validateNumber(rowHeight, 'rowHeight')
    validateNumber(width, 'width')
    validateNumber(height, 'height')
    const rows = blockRows(grid)
    return `<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${escapeAttribute(label)}" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">${title}${description}${background}<g shape-rendering="crispEdges" transform="scale(${characterWidth} ${rowHeight / 2})">${rows}</g></svg>`
  }
  const rows = grid.rows
    .map((row, y) => {
      const groups: string[] = []
      let index = 0
      let column = 0
      while (index < row.length) {
        const first = row[index]!
        const key = styleKey(first)
        const startColumn = column
        let text = first.character
        column += cellDisplayWidth(first)
        index += 1
        while (index < row.length && styleKey(row[index]!) === key) {
          text += row[index]!.character
          column += cellDisplayWidth(row[index]!)
          index += 1
        }
        const groupWidth = column - startColumn
        if (first.background !== undefined) {
          groups.push(
            `<rect x="${(startColumn * characterWidth).toFixed(2)}" y="${(y * rowHeight).toFixed(2)}" width="${(groupWidth * characterWidth).toFixed(2)}" height="${rowHeight.toFixed(2)}" fill="${escapeAttribute(first.background)}"/>`,
          )
        }
        groups.push(
          `<text x="${(startColumn * characterWidth).toFixed(2)}" y="${(y * rowHeight + fontSize).toFixed(2)}" ${attrs(first)}>${escapeText(text)}</text>`,
        )
      }
      return groups.join('')
    })
    .join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${escapeAttribute(label)}" viewBox="0 0 ${width.toFixed(2)} ${height.toFixed(2)}" width="${width.toFixed(2)}" height="${height.toFixed(2)}">${title}${description}${background}<g font-family="${escapeAttribute(family)}" font-size="${fontSize}" xml:space="preserve">${rows}</g></svg>`
}
