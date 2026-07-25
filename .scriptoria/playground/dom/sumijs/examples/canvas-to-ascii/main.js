function canvasImage(canvas) {
  const context = canvas.getContext('2d', { willReadFrequently: true })
  if (context === null) throw new Error('2D canvas context is unavailable.')
  const pixels = context.getImageData(0, 0, canvas.width, canvas.height)
  return { width: pixels.width, height: pixels.height, data: pixels.data }
}

function drawDemo(canvas) {
  const context = canvas.getContext('2d')
  if (context === null) throw new Error('2D canvas context is unavailable.')
  const gradient = context.createLinearGradient(0, 0, canvas.width, canvas.height)
  gradient.addColorStop(0, '#22d3ee')
  gradient.addColorStop(0.48, '#8b5cf6')
  gradient.addColorStop(1, '#f97316')
  context.fillStyle = '#050816'
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.fillStyle = gradient
  context.beginPath()
  context.arc(canvas.width * 0.5, canvas.height * 0.48, canvas.height * 0.34, 0, Math.PI * 2)
  context.fill()
  context.fillStyle = '#ffffff'
  context.font = `900 ${Math.floor(canvas.height * 0.28)}px system-ui`
  context.textAlign = 'center'
  context.textBaseline = 'middle'
  context.fillText('S', canvas.width * 0.5, canvas.height * 0.5)
}

export async function run({ module }) {
  const canvas = document.querySelector('#canvas')
  const width = document.querySelector('#width')
  const quality = document.querySelector('#quality')
  const color = document.querySelector('#color')
  drawDemo(canvas)

  async function render() {
    const result = await module.renderImage(canvasImage(canvas), {
      width: Number(width.value),
      quality: quality.value,
      color: color.checked,
      frame: { style: 'rounded', padding: 1 },
    })
    document.querySelector('#art').innerHTML = result.toHTML({
      ariaLabel: 'Canvas converted to ASCII art',
    })
    document.querySelector('#width-value').textContent = width.value
    document.querySelector('#status').textContent = `${result.width} × ${result.height}`
  }

  for (const element of [width, quality, color]) element.addEventListener('input', render)
  await render()
  return () => {
    for (const element of [width, quality, color]) element.removeEventListener('input', render)
  }
}
