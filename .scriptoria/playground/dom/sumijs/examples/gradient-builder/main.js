export function run({ module }) {
  const ids = ['text', 'color-a', 'color-b', 'color-c', 'direction', 'whitespace']
  const elements = Object.fromEntries(ids.map((id) => [id, document.querySelector(`#${id}`)]))

  function render() {
    const gradient = [
      elements['color-a'].value,
      elements['color-b'].value,
      elements['color-c'].value,
    ]
    const result = module.renderText(elements.text.value || ' ', {
      font: 'slant',
      layout: 'fitted',
      style: {
        gradient,
        gradientDirection: elements.direction.value,
        gradientWhitespace: elements.whitespace.checked,
        bold: true,
      },
    })
    document.querySelector('#art').innerHTML = result.toHTML({ ariaLabel: 'Gradient ASCII banner' })
    document.querySelector('#colors').textContent = gradient.join(' → ')
    document.querySelector('#status').textContent = elements.direction.value
  }

  for (const element of Object.values(elements)) element.addEventListener('input', render)
  render()
  return () => {
    for (const element of Object.values(elements)) element.removeEventListener('input', render)
  }
}
