export function run({ module }) {
  const text = document.querySelector('#text')
  const width = document.querySelector('#width')
  const overflow = document.querySelector('#overflow')
  const align = document.querySelector('#align')

  function render() {
    const requested = Number(width.value)
    const result = module.renderText(text.value || ' ', {
      font: 'mini',
      width: requested,
      maxWidth: requested,
      overflow: overflow.value,
      align: align.value,
      frame: { style: 'single', padding: 1 },
    })
    document.querySelector('#art').innerHTML = result.toHTML({ ariaLabel: 'Constrained banner' })
    document.querySelector('#width-value').textContent = width.value
    document.querySelector('#meta').textContent =
      `Requested ${requested} columns · rendered ${result.width} × ${result.height}`
    document.querySelector('#status').textContent = overflow.value
  }

  for (const element of [text, width, overflow, align]) element.addEventListener('input', render)
  render()
  return () => {
    for (const element of [text, width, overflow, align])
      element.removeEventListener('input', render)
  }
}
