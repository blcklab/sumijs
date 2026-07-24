export function run({ module }) {
  const output = document.querySelector('#output')
  const caption = document.querySelector('#caption')
  const ariaValue = document.querySelector('#aria-value')
  const fallbackValue = document.querySelector('#fallback-value')
  if (!(output instanceof HTMLElement) || !(caption instanceof HTMLElement) || !(ariaValue instanceof HTMLElement) || !(fallbackValue instanceof HTMLElement)) throw new Error('Accessibility elements were not found.')

  const accessibleText = 'SumiJS — accessible ASCII rendering toolkit'
  const result = module.renderText('SUMI', {
    font: 'shadow',
    style: { gradient: ['#2563eb', '#7c3aed'], gradientDirection: 'vertical', bold: true },
    frame: { style: 'rounded', padding: 1, title: 'Accessible figure', titleAlign: 'center' },
  })
  const ariaLabel = 'SUMI rendered as a framed gradient ASCII banner'
  output.innerHTML = result.toHTML({ className: 'ascii-output', ariaLabel, accessibleText, inlineStyles: true })
  caption.textContent = 'Visual ASCII art generated from an immutable grid.'
  ariaValue.textContent = ariaLabel
  fallbackValue.textContent = accessibleText
}
