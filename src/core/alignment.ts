import { cellDisplayWidth, rowDisplayWidth } from './display-width.js'
import { blankCell, createGrid } from './grid.js'
import { SumiError } from './errors.js'
import type { AsciiCell, AsciiGrid, OverflowMode, TextAlign } from '../types.js'

function blanks(length: number): AsciiCell[] {
  return Array.from({ length }, blankCell)
}

function alignRow(row: readonly AsciiCell[], width: number, align: TextAlign): AsciiCell[] {
  const currentWidth = rowDisplayWidth(row)
  if (currentWidth >= width) return [...row]
  const missing = width - currentWidth
  const left = align === 'right' ? missing : align === 'center' ? Math.floor(missing / 2) : 0
  return [...blanks(left), ...row, ...blanks(missing - left)]
}

function clipRow(
  row: readonly AsciiCell[],
  width: number,
  align: TextAlign,
): AsciiCell[] {
  const currentWidth = rowDisplayWidth(row)
  if (currentWidth <= width) return [...row]
  const overflow = currentWidth - width
  const start = align === 'right' ? overflow : align === 'center' ? Math.floor(overflow / 2) : 0
  const end = start + width
  const output: AsciiCell[] = []
  let column = 0

  for (const item of row) {
    const itemWidth = cellDisplayWidth(item)
    const itemStart = column
    const itemEnd = column + itemWidth
    column = itemEnd

    if (itemWidth === 0) {
      if (itemStart >= start && itemStart < end) output.push(item)
      continue
    }
    if (itemEnd <= start || itemStart >= end) continue
    if (itemStart >= start && itemEnd <= end) {
      output.push(item)
      continue
    }

    // Do not emit half of a wide grapheme. Preserve the requested visual
    // width with blank columns instead.
    output.push(...blanks(Math.min(itemEnd, end) - Math.max(itemStart, start)))
  }

  return output
}

export function constrainAndAlign(
  grid: AsciiGrid,
  width: number | undefined,
  maxWidth: number | undefined,
  align: TextAlign,
  overflow: OverflowMode,
): AsciiGrid {
  const target = width ?? (maxWidth !== undefined ? Math.min(grid.width, maxWidth) : grid.width)
  if (!Number.isFinite(target) || target < 0 || !Number.isInteger(target)) {
    throw new SumiError('INVALID_DIMENSIONS', 'width and maxWidth must be non-negative integers.')
  }
  if (overflow === 'wrap' && grid.width > target) {
    throw new SumiError(
      'INVALID_OPTIONS',
      'Wrapping must be performed before rendering so banner glyphs are not split at arbitrary columns.',
    )
  }
  if (overflow === 'preserve' && grid.width > target) return grid
  const rows = grid.rows.map((row) => alignRow(clipRow(row, target, align), target, align))
  return createGrid(rows, grid.metadata)
}
