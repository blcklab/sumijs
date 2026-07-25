function scene(width, height) {
  const data = new Uint8ClampedArray(width * height * 4)
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const offset = (y * width + x) * 4
      const wave = (Math.sin(x / 8) + Math.cos(y / 6) + 2) / 4
      data[offset] = Math.round(255 * wave)
      data[offset + 1] = Math.round(255 * (x / width))
      data[offset + 2] = Math.round(255 * (1 - y / height))
      data[offset + 3] = x < width * 0.08 ? Math.round((x / (width * 0.08)) * 255) : 255
    }
  }
  return { width, height, data }
}

export async function run({ module }) {
  const ids = ['brightness', 'contrast', 'gamma', 'invert', 'grayscale']
  const elements = Object.fromEntries(ids.map((id) => [id, document.querySelector(`#${id}`)]))
  const image = scene(180, 80)

  async function render() {
    const result = await module.renderImage(image, {
      width: 68,
      color: true,
      brightness: Number(elements.brightness.value),
      contrast: Number(elements.contrast.value),
      gamma: Number(elements.gamma.value),
      invert: elements.invert.checked,
      grayscale: elements.grayscale.checked,
      alphaThreshold: 8,
      transparentCharacter: '·',
      quality: 'detailed',
    })
    document.querySelector('#art').innerHTML = result.toHTML({
      ariaLabel: 'Adjusted image as ASCII art',
    })
    for (const name of ['brightness', 'contrast', 'gamma'])
      document.querySelector(`#${name}-value`).textContent = Number(elements[name].value).toFixed(2)
    document.querySelector('#status').textContent = `${result.width} × ${result.height}`
  }

  for (const element of Object.values(elements)) element.addEventListener('input', render)
  await render()
  return () => {
    for (const element of Object.values(elements)) element.removeEventListener('input', render)
  }
}
