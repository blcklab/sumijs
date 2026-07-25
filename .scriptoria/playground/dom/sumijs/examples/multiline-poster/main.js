export function run({ module }) {
  const text = document.querySelector('#text')
  const align = document.querySelector('#align')
  const spacing = document.querySelector('#spacing')

  function render() {
    const result = module.renderText(text.value, {
      font: 'mini',
      align: align.value,
      width: 46,
      lineSpacing: Number(spacing.value),
      style: { gradient: ['#38bdf8', '#a78bfa'], gradientDirection: 'vertical' },
      frame: {
        style: 'double',
        padding: { top: 1, right: 2, bottom: 1, left: 2 },
        title: 'POSTER',
        titleAlign: 'center',
      },
    })
    document.querySelector('#art').innerHTML = result.toHTML({
      ariaLabel: 'Multiline ASCII poster',
    })
    document.querySelector('#spacing-value').textContent = spacing.value
    document.querySelector('#status').textContent = `${result.width} × ${result.height}`
  }

  for (const element of [text, align, spacing]) element.addEventListener('input', render)
  render()
  return () => {
    for (const element of [text, align, spacing]) element.removeEventListener('input', render)
  }
}
