function radialImage(width, height) {
  const data = new Uint8ClampedArray(width * height * 4)
  const cx = width / 2
  const cy = height / 2
  const max = Math.hypot(cx, cy)
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const value = Math.round((Math.hypot(x - cx, y - cy) / max) * 255)
      const offset = (y * width + x) * 4
      data[offset] = value
      data[offset + 1] = value
      data[offset + 2] = value
      data[offset + 3] = 255
    }
  }
  return { width, height, data }
}

export async function run({ module }) {
  const threshold = document.querySelector('#threshold')
  const characters = document.querySelector('#characters')
  const image = radialImage(120, 60)

  async function render() {
    const common = {
      width: 52,
      height: 18,
      preserveAspectRatio: false,
      threshold: Number(threshold.value),
      characters: characters.value.length >= 2 ? characters.value : ' █',
    }
    const [plain, dithered] = await Promise.all([
      module.renderImage(image, { ...common, dither: false }),
      module.renderImage(image, { ...common, dither: true }),
    ])
    document.querySelector('#plain').innerHTML = plain.toHTML({
      ariaLabel: 'Threshold without dithering',
    })
    document.querySelector('#dithered').innerHTML = dithered.toHTML({
      ariaLabel: 'Threshold with dithering',
    })
    document.querySelector('#threshold-value').textContent = Number(threshold.value).toFixed(2)
    document.querySelector('#status').textContent = 'Compared'
  }

  threshold.addEventListener('input', render)
  characters.addEventListener('input', render)
  await render()
  return () => {
    threshold.removeEventListener('input', render)
    characters.removeEventListener('input', render)
  }
}
