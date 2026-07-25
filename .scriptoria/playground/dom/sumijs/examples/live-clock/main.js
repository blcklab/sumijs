export function run({ module }) {
  const font = document.querySelector('#font')
  const seconds = document.querySelector('#seconds')
  let renders = 0

  function render() {
    const now = new Date()
    const value = now.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      ...(seconds.checked ? { second: '2-digit' } : {}),
      hour12: false,
    })
    const result = module.renderText(value, {
      font: font.value,
      layout: 'fitted',
      style: { gradient: ['#22d3ee', '#818cf8'], gradientDirection: 'horizontal' },
    })
    document.querySelector('#art').innerHTML = result.toHTML({ ariaLabel: `Current time ${value}` })
    renders += 1
    document.querySelector('#renders').textContent = String(renders)
    document.querySelector('#updated').textContent = now.toLocaleTimeString()
    document.querySelector('#status').textContent = 'Live'
  }

  const timer = window.setInterval(render, 1000)
  font.addEventListener('input', render)
  seconds.addEventListener('input', render)
  render()

  return () => {
    window.clearInterval(timer)
    font.removeEventListener('input', render)
    seconds.removeEventListener('input', render)
  }
}
