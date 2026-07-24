export function run({ module }) {
  const input = document.querySelector('#gallery-text')
  const gallery = document.querySelector('#gallery')
  const count = document.querySelector('#count')
  if (!(input instanceof HTMLInputElement) || !(gallery instanceof HTMLElement) || !(count instanceof HTMLElement)) throw new Error('Gallery elements were not found.')

  const render = () => {
    const text = input.value.trim() || 'SUMI'
    const fonts = module.listFonts()
    gallery.replaceChildren(...fonts.map((font) => {
      const result = module.renderText(text, { font, layout: 'fitted', style: { color: '#6366f1', bold: true } })
      const card = document.createElement('article')
      card.className = 'card'
      card.innerHTML = `<div class="card__header"><strong>${font}</strong><span class="card__meta">${result.width} × ${result.height}</span></div>${result.toHTML({ className: 'ascii-output', ariaLabel: `${text} in ${font}`, accessibleText: text, inlineStyles: true })}`
      return card
    }))
    count.textContent = `${fonts.length} built-in fonts`
  }

  input.addEventListener('input', render)
  render()
  return () => input.removeEventListener('input', render)
}
