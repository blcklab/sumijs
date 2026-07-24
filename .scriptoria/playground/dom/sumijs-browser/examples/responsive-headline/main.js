export function run({ module }) {
  const headline = document.querySelector('#headline')
  const width = document.querySelector('#width')
  const container = document.querySelector('#container')
  const output = document.querySelector('#output')
  const status = document.querySelector('#status')
  if (!(headline instanceof HTMLInputElement) || !(width instanceof HTMLInputElement) || !(container instanceof HTMLElement) || !(output instanceof HTMLElement) || !(status instanceof HTMLElement)) throw new Error('Responsive demo elements were not found.')

  const render = () => {
    const available = Math.max(18, Math.floor(container.clientWidth / 13))
    const text = headline.value.trim() || 'RESPONSIVE'
    const result = module.renderText(text, {
      font: available < 48 ? 'mini' : 'slant',
      width: available,
      overflow: 'clip',
      align: 'center',
      style: { gradient: ['#0ea5e9', '#8b5cf6'], gradientDirection: 'horizontal', bold: true },
    })
    output.innerHTML = result.toHTML({ className: 'ascii-output', ariaLabel: `${text} responsive banner`, accessibleText: text, inlineStyles: true })
    status.textContent = `${container.clientWidth}px · ${available} columns`
  }

  const onWidth = () => {
    container.style.width = `${width.value}px`
    render()
  }
  const observer = new ResizeObserver(render)
  observer.observe(container)
  headline.addEventListener('input', render)
  width.addEventListener('input', onWidth)
  onWidth()

  return () => {
    observer.disconnect()
    headline.removeEventListener('input', render)
    width.removeEventListener('input', onWidth)
  }
}
