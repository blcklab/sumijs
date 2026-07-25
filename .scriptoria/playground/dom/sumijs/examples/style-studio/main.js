export function run({ module }) {
  const ids = ['text', 'foreground', 'background', 'bold', 'dim', 'italic', 'underline']
  const elements = Object.fromEntries(ids.map((id) => [id, document.querySelector(`#${id}`)]))

  function render() {
    const result = module.renderText(elements.text.value || ' ', {
      font: 'shadow',
      style: {
        color: elements.foreground.value,
        backgroundColor: elements.background.value,
        bold: elements.bold.checked,
        dim: elements.dim.checked,
        italic: elements.italic.checked,
        underline: elements.underline.checked,
      },
      frame: { style: 'rounded', padding: 1 },
    })
    document.querySelector('#art').innerHTML = result.toHTML({ ariaLabel: 'Styled ASCII banner' })
    document.querySelector('#status').textContent = 'Styled'
  }

  for (const element of Object.values(elements)) element.addEventListener('input', render)
  render()
  return () => {
    for (const element of Object.values(elements)) element.removeEventListener('input', render)
  }
}
