import { performance } from 'node:perf_hooks'
import { renderImage } from '../dist/image.js'

const sourceWidth = 480
const sourceHeight = 270
const outputWidth = 120
const iterations = 8

function createImage(kind) {
  const data = new Uint8ClampedArray(sourceWidth * sourceHeight * 4)
  let state = 0x9e3779b9
  const random = () => {
    state ^= state << 13
    state ^= state >>> 17
    state ^= state << 5
    return (state >>> 0) / 0xffffffff
  }
  for (let y = 0; y < sourceHeight; y += 1) {
    for (let x = 0; x < sourceWidth; x += 1) {
      const offset = (y * sourceWidth + x) * 4
      let red
      let green
      let blue
      if (kind === 'gradient') {
        red = (x / (sourceWidth - 1)) * 255
        green = (y / (sourceHeight - 1)) * 255
        blue = ((x + y) / (sourceWidth + sourceHeight - 2)) * 255
      } else if (kind === 'line-art') {
        const line = x % 24 < 3 || y % 18 < 2 || Math.abs(x - y) < 2
        red = green = blue = line ? 245 : 18
      } else {
        red = random() * 255
        green = random() * 255
        blue = random() * 255
      }
      data[offset] = Math.round(red)
      data[offset + 1] = Math.round(green)
      data[offset + 2] = Math.round(blue)
      data[offset + 3] = 255
    }
  }
  return { width: sourceWidth, height: sourceHeight, data }
}

const images = ['gradient', 'line-art', 'noise'].map((name) => ({ name, image: createImage(name) }))
const presets = ['fast', 'balanced', 'detailed']
const measurements = []

for (const { name, image } of images) {
  for (const quality of presets) {
    await renderImage(image, { quality, width: outputWidth })
    const samples = []
    let cells = 0
    for (let iteration = 0; iteration < iterations; iteration += 1) {
      const started = performance.now()
      const result = await renderImage(image, { quality, width: outputWidth })
      samples.push(performance.now() - started)
      cells = result.width * result.height
    }
    samples.sort((left, right) => left - right)
    const median = samples[Math.floor(samples.length / 2)]
    const average = samples.reduce((sum, value) => sum + value, 0) / samples.length
    measurements.push({ image: name, quality, median, average, cells })
  }
}

process.stdout.write('Image preset profile (informational; runtime and hardware dependent)\n')
process.stdout.write(
  `Source: ${sourceWidth}x${sourceHeight}; output width: ${outputWidth}; ` +
    `iterations: ${iterations}\n`,
)
for (const measurement of measurements) {
  process.stdout.write(
    `${measurement.image.padEnd(9)} ${measurement.quality.padEnd(8)} ` +
      `median ${measurement.median.toFixed(2).padStart(7)} ms  ` +
      `average ${measurement.average.toFixed(2).padStart(7)} ms  ` +
      `${measurement.cells} cells\n`,
  )
}
