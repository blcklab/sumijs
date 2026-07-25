export function run({ module }) {
  const text = document.querySelector('#text')
  const font = document.querySelector('#font')
  const layouts = ['full', 'fitted', 'smushed']

  function render() {
    const gallery = document.querySelector('#gallery')
    gallery.replaceChildren()
    for (const layout of layouts) {
      const result = module.renderText(text.value || ' ', { font: font.value, layout })
      const card = document.createElement('article')
      card.className = 'card'
      card.innerHTML = `<h3>${layout} · ${result.width} columns</h3>${result.toHTML({ ariaLabel: `${layout} layout` })}`
      gallery.append(card)
    }
    document.querySelector('#status').textContent = 'Compared'
  }

  text.addEventListener('input', render)
  font.addEventListener('input', render)
  render()
  return () => {
    text.removeEventListener('input', render)
    font.removeEventListener('input', render)
  }
}
