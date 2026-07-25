export function run({ module }) {
  const formats = ['html', 'plain', 'ansi', 'svg', 'json', 'toString']
  const text = document.querySelector('#text')
  const tabs = document.querySelector('#tabs')
  let active = 'html'
  let result

  for (const format of formats) {
    const button = document.createElement('button')
    button.type = 'button'
    button.textContent = format
    button.dataset.format = format
    tabs.append(button)
  }

  function rebuild() {
    result = module.renderText(text.value || ' ', {
      font: 'slant',
      style: { gradient: ['#38bdf8', '#f472b6'] },
      frame: { style: 'rounded', padding: 1 },
      defaultFormat: 'html',
    })
    show()
  }

  function show() {
    const visual = document.querySelector('#visual')
    const source = document.querySelector('#source')
    for (const button of tabs.querySelectorAll('button'))
      button.classList.toggle('is-active', button.dataset.format === active)
    visual.classList.toggle('hidden', !['html', 'svg'].includes(active))
    source.classList.toggle('hidden', ['html', 'svg'].includes(active))
    if (active === 'html') visual.innerHTML = result.toHTML({ ariaLabel: 'HTML output preview' })
    else if (active === 'svg')
      visual.innerHTML = result.toSVG({ background: '#0b1020', title: 'SVG output' })
    else if (active === 'plain') source.textContent = result.toPlainText()
    else if (active === 'ansi')
      source.textContent = JSON.stringify(result.toANSI({ colorLevel: 3 }))
    else if (active === 'json') source.textContent = JSON.stringify(result.toJSON(), null, 2)
    else source.textContent = result.toString()
    document.querySelector('#status').textContent = active
  }

  function choose(event) {
    const button = event.target.closest('button[data-format]')
    if (!button) return
    active = button.dataset.format
    show()
  }

  tabs.addEventListener('click', choose)
  text.addEventListener('input', rebuild)
  rebuild()
  return () => {
    tabs.removeEventListener('click', choose)
    text.removeEventListener('input', rebuild)
  }
}
