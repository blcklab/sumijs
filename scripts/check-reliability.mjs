import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { parseFont, renderImage, renderText, SumiError } from '../dist/index.js'

function createRandom(seed) {
  let state = seed >>> 0
  return () => {
    state ^= state << 13
    state ^= state >>> 17
    state ^= state << 5
    return (state >>> 0) / 0x1_0000_0000
  }
}

function randomInteger(random, minimum, maximum) {
  return minimum + Math.floor(random() * (maximum - minimum + 1))
}

function randomText(random, length) {
  const characters = [
    ...'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789 !?.,:;+-=_/\\()[]<>#@&%*|',
    '🌙',
    '🙂',
    'é',
    '\u0301',
    '\n',
    '\r',
  ]
  let result = ''
  for (let index = 0; index < length; index += 1) {
    result += characters[randomInteger(random, 0, characters.length - 1)]
  }
  return result
}

function assertGridShape(result) {
  assert.equal(result.grid.rows.length, result.height)
  for (const row of result.grid.rows) assert.equal(row.length, result.width)
}

const random = createRandom(0x51_55_4d_49)
const layouts = ['full', 'fitted', 'smushed']

for (let caseIndex = 0; caseIndex < 120; caseIndex += 1) {
  const input = randomText(random, randomInteger(random, 0, 40))
  const options = {
    layout: layouts[caseIndex % layouts.length],
    lineSpacing: randomInteger(random, 0, 2),
    letterSpacing: randomInteger(random, 0, 2),
  }
  const first = renderText(input, options)
  const second = renderText(input, options)
  assertGridShape(first)
  assert.deepEqual(first.toJSON(), second.toJSON())
  assert.equal(first.toPlainText(), second.toPlainText())
}


const wideFont = {
  name: 'wide-reliability',
  height: 1,
  horizontalLayout: 'fitted',
  glyphs: { A: ['A'], B: ['B'], '你': ['你'], ' ': [' '], '?': ['?'] },
}
const wide = renderText('A你B', { font: wideFont, width: 6, align: 'right' })
assert.equal(wide.width, 6)
assert.equal(wide.toPlainText({ preserveTrailingWhitespace: true }), '  A你B')
assert.equal(
  renderText('A你B', { font: wideFont, width: 2, align: 'center', overflow: 'clip' }).toPlainText(),
  '你',
)

const extendedFont = parseFont(
  readFileSync(new URL('../test/fixtures/fonts/tiny-extended.flf', import.meta.url), 'utf8'),
  'extended-fixture',
)
assert.equal(extendedFont.glyphs['★']?.[0], '★')
const rtlFont = parseFont(
  readFileSync(new URL('../test/fixtures/fonts/tiny-rtl.flf', import.meta.url), 'utf8'),
  'rtl-fixture',
)
assert.equal(renderText('AB', { font: rtlFont }).toPlainText(), 'BA')

const dangerous = '</pre><script>alert("sumi")</script>&<svg onload="x">'
const dangerousResult = renderText(dangerous)
const html = dangerousResult.toHTML({
  ariaLabel: dangerous,
  accessibleText: dangerous,
})
const svg = dangerousResult.toSVG({
  title: dangerous,
  description: dangerous,
})
assert.equal(html.includes('</pre><script>'), false)
assert.equal(html.includes('<script>'), false)
assert.equal(svg.includes('<script>'), false)
assert.equal(svg.includes('<svg onload='), false)
assert.equal(html.includes('&lt;'), true)
assert.equal(svg.includes('&lt;'), true)

for (let caseIndex = 0; caseIndex < 40; caseIndex += 1) {
  const sourceWidth = randomInteger(random, 1, 8)
  const sourceHeight = randomInteger(random, 1, 8)
  const data = new Uint8ClampedArray(sourceWidth * sourceHeight * 4)
  for (let index = 0; index < data.length; index += 1) {
    data[index] = randomInteger(random, 0, 255)
  }

  const decoded = { width: sourceWidth, height: sourceHeight, data }
  const options = {
    width: randomInteger(random, 1, 12),
    height: randomInteger(random, 1, 12),
    preserveAspectRatio: false,
    sampling: caseIndex % 2 === 0 ? 'average' : 'nearest',
    characters: ' .:-=+*#%@',
    dither: caseIndex % 3 === 0,
  }
  const first = await renderImage(decoded, options)
  const second = await renderImage(decoded, options)
  assertGridShape(first)
  assert.deepEqual(first.toJSON(), second.toJSON())
}


for (const quality of ['fast', 'balanced', 'detailed']) {
  const result = await renderImage(
    { width: 2, height: 1, data: new Uint8ClampedArray([0, 0, 0, 255, 255, 255, 255, 255]) },
    { width: 2, height: 1, quality },
  )
  assert.equal(result.width, 2)
  assert.equal(result.height, 1)
}
await assert.rejects(
  renderImage(
    { width: 2, height: 1, data: new Uint8ClampedArray(8) },
    { width: 2, height: 1, characters: ' 🌙' },
  ),
)

for (let width = 1; width <= 24; width += 1) {
  for (let height = 1; height <= 12; height += 1) {
    const result = await renderImage(
      { width: 1, height: 1, data: new Uint8ClampedArray([127, 127, 127, 255]) },
      { width, height, preserveAspectRatio: false },
    )
    assert.equal(result.width, width)
    assert.equal(result.height, height)
  }
}

await assert.rejects(
  renderImage(
    { width: 1, height: 1, data: new Uint8ClampedArray([0, 0, 0, 255]) },
    { width: 0 },
  ),
)

for (const source of ['', 'not-a-font', 'flf2a$ invalid', 'flf2a$ 0 0 0 0 0']) {
  assert.throws(
    () => parseFont(source),
    (error) => error instanceof SumiError && error.code === 'MALFORMED_FONT',
  )
}

process.stdout.write(
  'reliability probe passed (Unicode width, FIGlet fixtures, text determinism, escaping, image dimensions)\n',
)
