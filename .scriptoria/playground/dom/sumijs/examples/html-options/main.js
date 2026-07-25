export function run({ module }) {
  const ids = ['include-pre', 'include-container', 'inline-styles', 'aria', 'accessible']
  const elements = Object.fromEntries(ids.map((id) => [id, document.querySelector(`#${id}`)]))

  function render() {
    const result = module.renderText('HTML', {
      font: 'mini',
      style: { gradient: ['#22d3ee', '#a78bfa'] },
    })
    const html = result.toHTML({
      includePre: elements['include-pre'].checked,
      includeContainer: elements['include-container'].checked,
      inlineStyles: elements['inline-styles'].checked,
      className: 'demo-art',
      containerClassName: 'demo-container',
      ariaLabel: elements.aria.value,
      accessibleText: elements.accessible.value,
    })
    document.querySelector('#rendered').innerHTML = html
    document.querySelector('#source').textContent = html
    document.querySelector('#status').textContent = `${html.length} characters`
  }

  for (const element of Object.values(elements)) element.addEventListener('input', render)
  render()
  return () => {
    for (const element of Object.values(elements)) element.removeEventListener('input', render)
  }
}
