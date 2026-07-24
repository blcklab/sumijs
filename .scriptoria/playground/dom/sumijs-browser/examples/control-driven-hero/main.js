export function run({ module, inputs }) {
  const heading = document.querySelector('#heading')
  const subtitle = document.querySelector('#subtitle')
  const output = document.querySelector('#output')
  if (!(heading instanceof HTMLElement) || !(subtitle instanceof HTMLElement) || !(output instanceof HTMLElement)) throw new Error('Hero elements were not found.')

  const text = String(inputs.text || 'CREATE')
  const font = String(inputs.font || 'slant')
  const framed = Boolean(inputs.framed)
  const result = module.renderText(text, {
    font,
    layout: 'fitted',
    style: { color: '#7c3aed', bold: true },
    frame: framed ? { style: 'double', padding: 1 } : false,
  })

  heading.textContent = `${text} with SumiJS`
  subtitle.textContent = `Rendered with the ${font} font through Scriptoria controls and inserted into a browser DOM preview.`
  output.innerHTML = result.toHTML({ className: 'ascii-output', ariaLabel: `${text} hero banner`, accessibleText: text, inlineStyles: true })
}
