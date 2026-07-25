export function run({ module }) {
  const scenario = document.querySelector('#scenario')
  const button = document.querySelector('#run-error')
  const error = document.querySelector('#error')
  const success = document.querySelector('#success')
  const details = document.querySelector('#details')

  async function execute() {
    error.classList.add('hidden')
    success.classList.add('hidden')
    document.querySelector('#art').replaceChildren()
    try {
      let result
      if (scenario.value === 'unknown-font')
        result = module.renderText('FAIL', { font: 'missing-font' })
      else if (scenario.value === 'bad-width') result = module.renderText('FAIL', { width: -1 })
      else if (scenario.value === 'unsafe-color')
        result = module.renderText('FAIL', { style: { color: 'url(javascript:alert(1))' } })
      else if (scenario.value === 'bad-image')
        result = await module.renderImage({ width: 2, height: 2, data: new Uint8ClampedArray(3) })
      else if (scenario.value === 'too-large')
        result = await module.renderImage(
          { width: 2, height: 2, data: new Uint8ClampedArray(16) },
          { width: 3000 },
        )
      else result = module.renderText('SAFE', { font: 'mini', style: { color: '#22c55e' } })

      document.querySelector('#art').innerHTML = result.toHTML({
        ariaLabel: 'Successful recovery render',
      })
      success.textContent = 'The operation completed successfully.'
      success.classList.remove('hidden')
      details.textContent = JSON.stringify({ width: result.width, height: result.height }, null, 2)
      document.querySelector('#status').textContent = 'Success'
    } catch (caught) {
      const payload =
        caught instanceof module.SumiError
          ? {
              name: caught.name,
              code: caught.code,
              message: caught.message,
              details: caught.details ?? null,
            }
          : { name: 'UnknownError', message: String(caught) }
      error.textContent = `${payload.code ?? payload.name}: ${payload.message}`
      error.classList.remove('hidden')
      details.textContent = JSON.stringify(payload, null, 2)
      document.querySelector('#status').textContent = 'Handled safely'
    }
  }

  button.addEventListener('click', execute)
  scenario.addEventListener('input', execute)
  execute()
  return () => {
    button.removeEventListener('click', execute)
    scenario.removeEventListener('input', execute)
  }
}
