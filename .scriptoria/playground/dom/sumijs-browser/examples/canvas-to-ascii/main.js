export function run({ module }) {
  const canvas = document.querySelector('#source')
  const output = document.querySelector('#output')
  const widthInput = document.querySelector('#ascii-width')
  const status = document.querySelector('#status')
  const buttons = [...document.querySelectorAll('[data-pattern]')]
  if (!(canvas instanceof HTMLCanvasElement) || !(output instanceof HTMLElement) || !(widthInput instanceof HTMLInputElement) || !(status instanceof HTMLElement)) throw new Error('Canvas demo elements were not found.')
  const context = canvas.getContext('2d', { willReadFrequently: true })
  if (!context) throw new Error('Canvas 2D is unavailable.')
  let pattern = 'waves'

  const draw = () => {
    const { width, height } = canvas
    const image = context.createImageData(width, height)
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        const offset = (y * width + x) * 4
        let value = 0
        if (pattern === 'rings') value = 128 + Math.sin(Math.hypot(x - width / 2, y - height / 2) * .22) * 127
        else if (pattern === 'checker') value = ((Math.floor(x / 14) + Math.floor(y / 14)) % 2) * 255
        else value = 128 + Math.sin(x * .11 + Math.sin(y * .12) * 3) * 127
        image.data[offset] = value
        image.data[offset + 1] = value
        image.data[offset + 2] = value
        image.data[offset + 3] = 255
      }
    }
    context.putImageData(image, 0, 0)
    return image
  }

  const render = async () => {
    const image = draw()
    const width = Number(widthInput.value)
    const result = await module.renderImage({ width: image.width, height: image.height, data: image.data }, { width, charset: 'detailed', grayscale: true, preserveAspectRatio: true })
    output.innerHTML = result.toHTML({ className: 'ascii-output', ariaLabel: `${pattern} canvas rendered as ASCII`, inlineStyles: true })
    status.textContent = `${result.width} × ${result.height}`
  }

  const onButton = (event) => {
    const button = event.currentTarget
    if (!(button instanceof HTMLButtonElement)) return
    pattern = button.dataset.pattern || 'waves'
    buttons.forEach((item) => item.setAttribute('aria-pressed', String(item === button)))
    void render()
  }
  buttons.forEach((button) => button.addEventListener('click', onButton))
  widthInput.addEventListener('input', render)
  void render()

  return () => {
    buttons.forEach((button) => button.removeEventListener('click', onButton))
    widthInput.removeEventListener('input', render)
  }
}
