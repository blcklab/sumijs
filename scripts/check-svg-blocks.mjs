import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createRequire } from 'node:module'
import { renderText } from '../dist/text.js'
import { mini } from '../dist/fonts/mini.js'
import { block } from '../dist/fonts/block.js'
import { formatSVG } from '../dist/formatters.js'

const metadata = { source: 'text', accessibleText: 'Pixels <&>' }
const grid = {
  width: 4,
  height: 1,
  rows: [
    [
      { character: '█', foreground: '#123456' },
      { character: '▀', foreground: '#654321', dim: true },
      { character: '▄', background: '#abc' },
      { character: ' ', background: '#fff' },
    ],
  ],
  metadata,
}

function rects(svg) {
  const pattern =
    /<rect x="(\d+)" y="(\d+)" width="1" height="(\d+)" fill="([#\da-f]+)"( opacity="0.7")?\/>/gu
  return [...svg.matchAll(pattern)].map((m) => [
    Number(m[1]),
    Number(m[2]),
    Number(m[3]),
    m[4],
    Boolean(m[5]),
  ])
}

test('geometry preserves each full/half block, whitespace, backgrounds and dim', () => {
  const svg = formatSVG(grid, { mode: 'blocks', fontSize: 10, lineHeight: 1 })
  assert.match(svg, /viewBox="0 0 24.8 10"/u)
  assert.match(svg, /transform="scale\(6.2 5\)"/u)
  assert.match(svg, /aria-label="Pixels &lt;&amp;&gt;"/u)
  assert.doesNotMatch(svg, /<text\b|font-family/u)
  assert.deepEqual(rects(svg), [
    [2, 0, 2, '#aabbcc', false],
    [3, 0, 2, '#ffffff', false],
    [0, 0, 2, '#123456', false],
    [1, 0, 1, '#654321', true],
    [2, 1, 1, '#000000', false],
  ])
})

test('all mini and block glyphs preserve the exact underlying grid and gradients', () => {
  for (const font of [mini, block]) {
    for (const input of [
      'AVELURS TINIO',
      'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
      '0123456789',
      '!?.,:;+-=_/\\()[]<>#@&%*|',
      'A\nB',
    ]) {
      const result = renderText(input, {
        font,
        layout: 'full',
        style: { gradient: ['#ddd6fe', '#93c5fd'] },
      })
      const before = result.toJSON()
      const svg = result.toSVG({ mode: 'blocks' })
      const expected = []
      for (const [y, row] of result.grid.rows.entries()) {
        for (const [x, cell] of row.entries()) {
          if (cell.character === ' ') continue
          expected.push([
            x,
            y * 2 + (cell.character === '▄' ? 1 : 0),
            cell.character === '█' ? 2 : 1,
            cell.foreground,
            false,
          ])
        }
      }
      assert.deepEqual(rects(svg), expected)
      assert.doesNotMatch(svg, /<text\b|font-family/u)
      assert.deepEqual(result.toJSON(), before)
      assert.equal(result.toSVG(), result.toSVG({ mode: 'text' }))
      assert.equal(result.toString({ format: 'svg', svg: { mode: 'blocks' } }), svg)
    }
  }
})

test('escaping, invalid options and unsupported glyphs fail closed', () => {
  const svg = formatSVG(grid, {
    mode: 'blocks',
    title: '<script>',
    description: '<&>',
    ariaLabel: '" onload="x',
  })
  assert.match(svg, /<title>&lt;script&gt;<\/title>/u)
  assert.match(svg, /<desc>&lt;&amp;&gt;<\/desc>/u)
  assert.match(svg, /aria-label="&quot; onload=&quot;x"/u)
  assert.doesNotMatch(svg, /<script>| onload="x"/u)
  for (const options of [
    { mode: 'unknown' },
    { mode: 'blocks', fontSize: 0 },
    { mode: 'blocks', letterSpacing: -100 },
    { mode: 'blocks', lineHeight: Infinity },
  ]) {
    assert.throws(() => formatSVG(grid, options), { code: 'INVALID_OPTIONS' })
  }
  for (const cell of [
    { character: 'A' },
    { character: '█', bold: true },
    { character: '█', italic: true },
    { character: '█', underline: true },
    { character: '█', foreground: 'url(https://example.com/p)' },
  ]) {
    assert.throws(() => formatSVG({ ...grid, width: 1, rows: [[cell]] }, { mode: 'blocks' }), {
      code: 'INVALID_OPTIONS',
    })
  }
})

test('CommonJS and ESM produce identical geometric SVG', () => {
  const require = createRequire(import.meta.url)
  const cjs = require('../dist/text.cjs')
  const cjsMini = require('../dist/fonts/mini.cjs').mini
  const options = { mode: 'blocks' }
  assert.equal(
    cjs.renderText('SUMI', { font: cjsMini }).toSVG(options),
    renderText('SUMI', { font: mini }).toSVG(options),
  )
})
