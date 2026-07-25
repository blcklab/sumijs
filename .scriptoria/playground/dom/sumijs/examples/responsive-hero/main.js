export function run({ module }) {
  const shell = document.querySelector('#hero-shell')
  const text = document.querySelector('#text')
  const font = document.querySelector('#font')
  let lastWidth = 0

  function render() {
    const columns = Math.max(24, Math.min(90, Math.floor(shell.clientWidth / 9)))
    if (columns === lastWidth && document.querySelector('#art').childElementCount > 0) return
    lastWidth = columns
    const result = module.renderText(text.value || ' ', {
      font: font.value,
      maxWidth: columns,
      width: columns,
      overflow: 'wrap',
      align: 'left',
      style: { gradient: ['#4f46e5', '#db2777'], gradientDirection: 'diagonal', bold: true },
    })
    document.querySelector('#art').innerHTML = result.toHTML({
      ariaLabel: `${text.value} hero heading`,
    })
    document.querySelector('#status').textContent = `${columns} columns`
  }

  const observer = new ResizeObserver(render)
  observer.observe(shell)
  function rerender() {
    lastWidth = 0
    render()
  }

  text.addEventListener('input', rerender)
  font.addEventListener('input', rerender)
  render()
  return () => {
    observer.disconnect()
    text.removeEventListener('input', rerender)
    font.removeEventListener('input', rerender)
  }
}
