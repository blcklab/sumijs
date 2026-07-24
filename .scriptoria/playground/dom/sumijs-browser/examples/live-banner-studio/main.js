export function run({ module }) {
  const form = document.querySelector('#studio-form')
  const text = document.querySelector('#text')
  const font = document.querySelector('#font')
  const layout = document.querySelector('#layout')
  const frame = document.querySelector('#frame')
  const output = document.querySelector('#output')

  if (!(form instanceof HTMLFormElement) || !(text instanceof HTMLInputElement) || !(font instanceof HTMLSelectElement) || !(layout instanceof HTMLSelectElement) || !(frame instanceof HTMLInputElement) || !(output instanceof HTMLElement)) {
    throw new Error('Studio elements were not found.')
  }

  const render = () => {
    const value = text.value.trim() || 'SUMIJS'
    const result = module.renderText(value, {
      font: font.value,
      layout: layout.value,
      style: {
        gradient: ['#6366f1', '#ec4899', '#f59e0b'],
        gradientDirection: 'horizontal',
        bold: true,
      },
      frame: frame.checked ? { style: 'rounded', padding: 1, title: 'Live Studio', titleAlign: 'center' } : false,
    })

    output.innerHTML = result.toHTML({
      className: 'ascii-output',
      ariaLabel: `${value} ASCII banner`,
      accessibleText: value,
      inlineStyles: true,
    })
  }

  form.addEventListener('input', render)
  form.addEventListener('change', render)
  render()

  return () => {
    form.removeEventListener('input', render)
    form.removeEventListener('change', render)
  }
}
