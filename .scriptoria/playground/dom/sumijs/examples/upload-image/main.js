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
  const file = document.querySelector('#file')
  const width = document.querySelector('#width')
  const color = document.querySelector('#color')
  const error = document.querySelector('#error')
  let objectUrl
  drawDemo(canvas)

  async function render() {
    error.classList.add('hidden')
    try {
      const result = await module.renderImage(canvasImage(canvas), {
        width: Number(width.value),
        color: color.checked,
        quality: 'detailed',
      })
      document.querySelector('#art').innerHTML = result.toHTML({
        ariaLabel: 'Uploaded image converted to ASCII',
      })
      document.querySelector('#width-value').textContent = width.value
      document.querySelector('#status').textContent = `${result.width} × ${result.height}`
    } catch (caught) {
      error.textContent = caught instanceof Error ? caught.message : String(caught)
      error.classList.remove('hidden')
    }
  }

  async function loadFile() {
    const selected = file.files?.[0]
    if (selected === undefined) return
    if (objectUrl !== undefined) URL.revokeObjectURL(objectUrl)
    objectUrl = URL.createObjectURL(selected)
    const image = new Image()
    await new Promise((resolve, reject) => {
      image.onload = resolve
      image.onerror = () => reject(new Error('Unable to decode the selected image.'))
      image.src = objectUrl
    })
    const context = canvas.getContext('2d')
    const scale = Math.min(1, 480 / image.naturalWidth)
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale))
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale))
    context.drawImage(image, 0, 0, canvas.width, canvas.height)
    await render()
  }

  file.addEventListener('change', loadFile)
  width.addEventListener('input', render)
  color.addEventListener('input', render)
  await render()
  return () => {
    file.removeEventListener('change', loadFile)
    width.removeEventListener('input', render)
    color.removeEventListener('input', render)
    if (objectUrl !== undefined) URL.revokeObjectURL(objectUrl)
  }
}
