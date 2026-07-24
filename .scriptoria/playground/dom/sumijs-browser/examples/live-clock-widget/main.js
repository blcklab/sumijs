export function run({ module }) {
  const clock = document.querySelector('#clock')
  const date = document.querySelector('#date')
  if (!(clock instanceof HTMLElement) || !(date instanceof HTMLElement)) throw new Error('Clock elements were not found.')

  const tick = () => {
    const now = new Date()
    const value = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })
    const result = module.renderText(value, { font: 'mini', layout: 'fitted', style: { gradient: ['#22d3ee', '#818cf8', '#f472b6'], gradientDirection: 'horizontal', bold: true } })
    clock.innerHTML = result.toHTML({ className: 'ascii-output', ariaLabel: `Current time ${value}`, accessibleText: value, inlineStyles: true })
    date.textContent = now.toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
  }

  tick()
  const interval = window.setInterval(tick, 1000)
  return () => window.clearInterval(interval)
}
