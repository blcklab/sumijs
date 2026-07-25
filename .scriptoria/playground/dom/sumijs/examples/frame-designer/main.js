export function run({ module }) {
  const ids = ['style', 'title', 'title-align', 'padding', 'margin']
  const elements = Object.fromEntries(ids.map((id) => [id, document.querySelector(`#${id}`)]))

  function render() {
    const result = module.renderText('FRAME', {
      font: 'mini',
      style: { color: '#f9a8d4' },
      frame: {
        style: elements.style.value,
        padding: Number(elements.padding.value),
        margin: Number(elements.margin.value),
        title: elements.title.value,
        titleAlign: elements['title-align'].value,
      },
    })
    document.querySelector('#art').innerHTML = result.toHTML({ ariaLabel: 'Framed ASCII banner' })
    document.querySelector('#padding-value').textContent = elements.padding.value
    document.querySelector('#margin-value').textContent = elements.margin.value
    document.querySelector('#status').textContent = `${result.width} × ${result.height}`
  }

  for (const element of Object.values(elements)) element.addEventListener('input', render)
  render()
  return () => {
    for (const element of Object.values(elements)) element.removeEventListener('input', render)
  }
}
