export function run({ module }) {
  const text = document.querySelector('#text')
  const letter = document.querySelector('#letter')
  const line = document.querySelector('#line')

  function render() {
    const result = module.renderText(text.value, {
      font: 'mini',
      letterSpacing: Number(letter.value),
      lineSpacing: Number(line.value),
      style: { color: '#67e8f9' },
    })
    document.querySelector('#art').innerHTML = result.toHTML({ ariaLabel: 'Spaced ASCII text' })
    document.querySelector('#letter-value').textContent = letter.value
    document.querySelector('#line-value').textContent = line.value
    document.querySelector('#width').textContent = String(result.width)
    document.querySelector('#height').textContent = String(result.height)
    document.querySelector('#status').textContent = 'Measured'
  }

  for (const element of [text, letter, line]) element.addEventListener('input', render)
  render()
  return () => {
    for (const element of [text, letter, line]) element.removeEventListener('input', render)
  }
}
