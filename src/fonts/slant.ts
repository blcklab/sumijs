import { buildFont, replaceInk } from './build-font.js'

function slantRows(rows: readonly string[]): readonly string[] {
  const source = replaceInk(rows, '█')
  return source.map((row, index) => {
    const shift = Math.floor((source.length - index - 1) / 2)
    return `${' '.repeat(shift)}${row}`
  })
}

export const slant = buildFont({
  name: 'slant',
  layout: 'full',
  transform: slantRows,
})

export default slant
