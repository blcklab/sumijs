export function run({ module }) {
  const text = document.querySelector('#text')
  const font = document.querySelector('#font')
  const layout = document.querySelector('#layout')
  const frame = document.querySelector('#frame')
  const direction = document.querySelector('#direction')
  const bold = document.querySelector('#bold')
  const art = document.querySelector('#art')
  const status = document.querySelector('#status')

  for (const name of module.listFonts()) {
    const option = document.createElement('option')
    option.value = name
    option.textContent = name
    option.selected = name === 'slant'
    font.append(option)
  }

  function render() {
    const frameValue =
      frame.value === 'none'
        ? false
        : {
            style: frame.value,
            padding: 1,
            title: 'SumiJS',
            titleAlign: 'center',
          }
    const result = module.renderText(text.value || ' ', {
      font: font.value,
      layout: layout.value,
      style: {
        gradient: ['#818cf8', '#ec4899', '#f59e0b'],
        gradientDirection: direction.value,
        bold: bold.checked,
      },
      frame: frameValue,
    })
    art.innerHTML = result.toHTML({ ariaLabel: `${text.value} ASCII banner` })
    document.querySelector('#width').textContent = String(result.width)
    document.querySelector('#height').textContent = String(result.height)
    document.querySelector('#font-name').textContent = font.value
    status.textContent = 'Rendered'
  }

  const elements = [text, font, layout, frame, direction, bold]
  for (const element of elements) element.addEventListener('input', render)
  render()

  return () => {
    for (const element of elements) element.removeEventListener('input', render)
  }
}
