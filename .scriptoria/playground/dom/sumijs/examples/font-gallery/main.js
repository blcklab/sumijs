export function run({ module }) {
  const text = document.querySelector('#text')
  const layout = document.querySelector('#layout')
  const gallery = document.querySelector('#gallery')

  function render() {
    gallery.replaceChildren()
    for (const font of module.listFonts()) {
      const result = module.renderText(text.value || ' ', { font, layout: layout.value })
      const card = document.createElement('article')
      card.className = 'card'
      const heading = document.createElement('h3')
      heading.textContent = `${font} · ${result.width}×${result.height}`
      const output = document.createElement('div')
      output.innerHTML = result.toHTML({ ariaLabel: `${font} font preview` })
      card.append(heading, output)
      gallery.append(card)
    }
    document.querySelector('#status').textContent = '5 fonts'
  }

  text.addEventListener('input', render)
  layout.addEventListener('input', render)
  render()
  return () => {
    text.removeEventListener('input', render)
    layout.removeEventListener('input', render)
  }
}
