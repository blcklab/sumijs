function pixelArt(scale) {
  const pattern = [
    '00111100',
    '01222210',
    '12233221',
    '12344321',
    '12344321',
    '12233221',
    '01222210',
    '00111100',
  ]
  const colors = ['#050816', '#2563eb', '#7c3aed', '#ec4899', '#fbbf24']
  const width = pattern[0].length * scale
  const height = pattern.length * scale
  const data = new Uint8ClampedArray(width * height * 4)
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const color = colors[Number(pattern[Math.floor(y / scale)][Math.floor(x / scale)])]
      const red = Number.parseInt(color.slice(1, 3), 16)
      const green = Number.parseInt(color.slice(3, 5), 16)
      const blue = Number.parseInt(color.slice(5, 7), 16)
      const offset = (y * width + x) * 4
      data.set([red, green, blue, 255], offset)
    }
  }
  return { width, height, data }
}

export async function run({ module }) {
  const scale = document.querySelector('#scale')
  const grayscale = document.querySelector('#grayscale')
  const charset = document.querySelector('#charset')

  async function render() {
    const image = pixelArt(Number(scale.value))
    const result = await module.renderImage(image, {
      width: 32,
      height: 16,
      preserveAspectRatio: false,
      color: true,
      grayscale: grayscale.checked,
      charset: charset.value,
      sampling: 'nearest',
      frame: { style: 'rounded', padding: 1 },
    })
    document.querySelector('#art').innerHTML = result.toHTML({
      ariaLabel: 'Colored pixel art rendered as ASCII',
    })
    const colored = result.grid.rows.flat().filter((cell) => cell.foreground !== undefined).length
    document.querySelector('#colored').textContent = String(colored)
    document.querySelector('#dimensions').textContent = `${result.width} × ${result.height}`
    document.querySelector('#scale-value').textContent = scale.value
    document.querySelector('#status').textContent = grayscale.checked ? 'Grayscale' : 'RGB'
  }

  for (const element of [scale, grayscale, charset]) element.addEventListener('input', render)
  await render()
  return () => {
    for (const element of [scale, grayscale, charset]) element.removeEventListener('input', render)
  }
}
