export function run({ module }) {
  const text = document.querySelector('#text')
  const fallback = document.querySelector('#fallback')

  function render() {
    const result = module.renderText(text.value, {
      font: 'mini',
      fallbackCharacter: fallback.value || '?',
      frame: { style: 'rounded', padding: 1 },
    })
    document.querySelector('#art').innerHTML = result.toHTML({
      ariaLabel: 'Unicode fallback demonstration',
    })
    document.querySelector('#js-length').textContent = String(text.value.length)
    document.querySelector('#graphemes').textContent = String(
      [...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(text.value)].length,
    )
    document.querySelector('#columns').textContent = String(result.width)
    document.querySelector('#plain').textContent = result.toPlainText()
    document.querySelector('#status').textContent = 'Display width aware'
  }

  text.addEventListener('input', render)
  fallback.addEventListener('input', render)
  render()
  return () => {
    text.removeEventListener('input', render)
    fallback.removeEventListener('input', render)
  }
}
