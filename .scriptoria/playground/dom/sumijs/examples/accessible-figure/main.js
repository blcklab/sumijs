export function run({ module }) {
  const text = document.querySelector('#text')
  const aria = document.querySelector('#aria')
  const fallback = document.querySelector('#fallback')

  function render() {
    const result = module.renderText(text.value || ' ', {
      font: 'block',
      style: { color: '#4338ca', bold: true },
    })
    const html = result.toHTML({
      ariaLabel: aria.value,
      accessibleText: fallback.value,
      includeContainer: true,
      containerClassName: 'accessible-logo',
    })
    const art = document.querySelector('#art')
    art.innerHTML = html
    const pre = art.querySelector('pre')
    const hidden = art.querySelector('.sumi-art__accessible')
    document.querySelector('#inspection').textContent = JSON.stringify(
      {
        role: pre?.getAttribute('role') ?? 'implicit pre',
        ariaLabel: pre?.getAttribute('aria-label'),
        hiddenText: hidden?.textContent,
        escapedUserText: !html.includes('<script'),
      },
      null,
      2,
    )
    document.querySelector('#status').textContent = 'Accessible markup'
  }

  for (const element of [text, aria, fallback]) element.addEventListener('input', render)
  render()
  return () => {
    for (const element of [text, aria, fallback]) element.removeEventListener('input', render)
  }
}
