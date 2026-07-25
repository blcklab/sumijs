import { buildFont } from './build-font.js'

function compactPair(top: string, bottom: string, width: number): string {
  let output = ''
  for (let index = 0; index < width; index += 1) {
    const upper = top[index] === '#'
    const lower = bottom[index] === '#'
    output += upper && lower ? '█' : upper ? '▀' : lower ? '▄' : ' '
  }
  return output
}

function miniRows(rows: readonly string[]): readonly string[] {
  const width = rows.reduce((maximum, row) => Math.max(maximum, row.length), 0)
  const padded = rows.map((row) => row.padEnd(width))
  return [
    compactPair(padded[0] ?? '', padded[1] ?? '', width),
    compactPair(padded[2] ?? '', padded[3] ?? '', width),
    compactPair(padded[4] ?? '', '', width),
  ]
}

export const mini = buildFont({
  name: 'mini',
  layout: 'full',
  transform: miniRows,
})

export default mini
