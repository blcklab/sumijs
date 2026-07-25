export function run({ module, inputs }) {
  const result = module.renderText(String(inputs.text ?? 'CONTROL'), {
    font: String(inputs.font ?? 'block'),
    style: { color: String(inputs.color ?? '#22c55e'), bold: true },
    frame: inputs.frame === true ? { style: 'rounded', padding: 1 } : false,
  })
  document.querySelector('#art').innerHTML = result.toHTML({
    ariaLabel: `${String(inputs.text ?? 'CONTROL')} banner`,
  })
  document.querySelector('#input-value').textContent = String(inputs.text ?? '')
  document.querySelector('#dimensions').textContent = `${result.width} × ${result.height}`
  document.querySelector('#status').textContent = 'Inputs applied'
}
