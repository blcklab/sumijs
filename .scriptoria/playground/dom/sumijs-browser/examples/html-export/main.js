export function run({ module }) {
  const input = document.querySelector('#export-text')
  const preview = document.querySelector('#preview')
  const source = document.querySelector('#source')
  const previewTab = document.querySelector('#preview-tab')
  const sourceTab = document.querySelector('#source-tab')
  const status = document.querySelector('#status')
  if (!(input instanceof HTMLInputElement) || !(preview instanceof HTMLElement) || !(source instanceof HTMLElement) || !(previewTab instanceof HTMLButtonElement) || !(sourceTab instanceof HTMLButtonElement) || !(status instanceof HTMLElement)) throw new Error('Export elements were not found.')

  const render = () => {
    const text = input.value.trim() || 'SHIP'
    const result = module.renderText(text, { font: 'mini', style: { color: '#0ea5e9', bold: true }, frame: { style: 'single', padding: 1 } })
    const html = result.toHTML({ className: 'ascii-output', ariaLabel: `${text} exported banner`, accessibleText: text, inlineStyles: true })
    preview.innerHTML = html
    source.textContent = html
    status.textContent = `${html.length} characters · ${result.width} × ${result.height}`
  }
  const show = (mode) => {
    const isPreview = mode === 'preview'
    preview.hidden = !isPreview
    source.hidden = isPreview
    previewTab.setAttribute('aria-pressed', String(isPreview))
    sourceTab.setAttribute('aria-pressed', String(!isPreview))
  }
  const onPreview = () => show('preview')
  const onSource = () => show('source')
  input.addEventListener('input', render)
  previewTab.addEventListener('click', onPreview)
  sourceTab.addEventListener('click', onSource)
  render()
  show('preview')

  return () => {
    input.removeEventListener('input', render)
    previewTab.removeEventListener('click', onPreview)
    sourceTab.removeEventListener('click', onSource)
  }
}
