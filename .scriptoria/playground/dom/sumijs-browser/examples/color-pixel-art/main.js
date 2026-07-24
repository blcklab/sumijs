export function run({ module }) {
  const output = document.querySelector('#output')
  const charset = document.querySelector('#charset')
  const buttons = [...document.querySelectorAll('[data-palette]')]
  if (!(output instanceof HTMLElement) || !(charset instanceof HTMLSelectElement)) throw new Error('Pixel-art elements were not found.')
  let palette = 'sunset'

  const palettes = {
    sunset: [[244, 63, 94], [249, 115, 22], [250, 204, 21], [124, 58, 237]],
    ocean: [[14, 165, 233], [6, 182, 212], [37, 99, 235], [15, 23, 42]],
    forest: [[34, 197, 94], [22, 163, 74], [132, 204, 22], [20, 83, 45]],
  }

  const render = async () => {
    const width = 36
    const height = 18
    const data = new Uint8ClampedArray(width * height * 4)
    const colors = palettes[palette]
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        const offset = (y * width + x) * 4
        const wave = Math.sin(x * .4) + Math.cos(y * .55)
        const index = Math.abs(Math.floor((x / width) * colors.length + wave)) % colors.length
        const [red, green, blue] = colors[index]
        data[offset] = red
        data[offset + 1] = green
        data[offset + 2] = blue
        data[offset + 3] = 255
      }
    }
    const result = await module.renderImage({ width, height, data }, { width, height, preserveAspectRatio: false, charset: charset.value, color: true, grayscale: false })
    output.innerHTML = result.toHTML({ className: 'ascii-output', ariaLabel: `${palette} colored ASCII pattern`, inlineStyles: true })
  }

  const onButton = (event) => {
    const button = event.currentTarget
    if (!(button instanceof HTMLButtonElement)) return
    palette = button.dataset.palette || 'sunset'
    buttons.forEach((item) => item.setAttribute('aria-pressed', String(item === button)))
    void render()
  }
  buttons.forEach((button) => button.addEventListener('click', onButton))
  charset.addEventListener('change', render)
  void render()

  return () => {
    buttons.forEach((button) => button.removeEventListener('click', onButton))
    charset.removeEventListener('change', render)
  }
}
