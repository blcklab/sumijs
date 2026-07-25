export function run({ module }) {
  const text = document.querySelector('#text')
  const preset = document.querySelector('#preset')
  const definitions = {
    dots: {
      topLeft: '·',
      top: '·',
      topRight: '·',
      right: '·',
      bottomRight: '·',
      bottom: '·',
      bottomLeft: '·',
      left: '·',
    },
    stars: {
      topLeft: '✦',
      top: '─',
      topRight: '✦',
      right: '│',
      bottomRight: '✦',
      bottom: '─',
      bottomLeft: '✦',
      left: '│',
    },
    tech: {
      topLeft: '╭',
      top: '━',
      topRight: '╮',
      right: '┃',
      bottomRight: '╯',
      bottom: '━',
      bottomLeft: '╰',
      left: '┃',
    },
  }

  function render() {
    const style = definitions[preset.value]
    const result = module.renderText(text.value || ' ', {
      font: 'mini',
      style: { color: '#c4b5fd' },
      frame: {
        style,
        padding: { top: 1, right: 2, bottom: 1, left: 2 },
        title: 'CUSTOM',
        titleAlign: 'center',
      },
    })
    document.querySelector('#art').innerHTML = result.toHTML({
      ariaLabel: 'Custom bordered ASCII banner',
    })
    document.querySelector('#definition').textContent = JSON.stringify(style, null, 2)
    document.querySelector('#status').textContent = preset.value
  }

  text.addEventListener('input', render)
  preset.addEventListener('input', render)
  render()
  return () => {
    text.removeEventListener('input', render)
    preset.removeEventListener('input', render)
  }
}
