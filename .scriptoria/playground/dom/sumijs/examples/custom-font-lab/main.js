const sampleFont =
  'flf2a$ 1 1 1 0 0\n$@@\n!@@\n"@@\n#@@\n$@@\n%@@\n&@@\n\'@@\n(@@\n)@@\n*@@\n+@@\n,@@\n-@@\n.@@\n/@@\n0@@\n1@@\n2@@\n3@@\n4@@\n5@@\n6@@\n7@@\n8@@\n9@@\n:@@\n;@@\n<@@\n=@@\n>@@\n?@@\n@@@\nA@@\nB@@\nC@@\nD@@\nE@@\nF@@\nG@@\nH@@\nI@@\nJ@@\nK@@\nL@@\nM@@\nN@@\nO@@\nP@@\nQ@@\nR@@\nS@@\nT@@\nU@@\nV@@\nW@@\nX@@\nY@@\nZ@@\n[@@\n\\@@\n]@@\n^@@\n_@@\n`@@\na@@\nb@@\nc@@\nd@@\ne@@\nf@@\ng@@\nh@@\ni@@\nj@@\nk@@\nl@@\nm@@\nn@@\no@@\np@@\nq@@\nr@@\ns@@\nt@@\nu@@\nv@@\nw@@\nx@@\ny@@\nz@@\n{@@\n|@@\n}@@\n~@@\n'

export function run({ module }) {
  const text = document.querySelector('#text')
  const source = document.querySelector('#font-source')
  const reset = document.querySelector('#reset')
  const error = document.querySelector('#error')
  const success = document.querySelector('#success')
  source.value = sampleFont

  function render() {
    error.classList.add('hidden')
    success.classList.add('hidden')
    try {
      const font = module.parseFont(source.value, 'playground-custom')
      const result = module.renderText(text.value || ' ', {
        font,
        frame: { style: 'single', padding: 1 },
      })
      document.querySelector('#art').innerHTML = result.toHTML({
        ariaLabel: 'Custom FIGlet font preview',
      })
      success.textContent = `Parsed ${font.name}: ${Object.keys(font.glyphs).length} glyphs, ${font.height} row high.`
      success.classList.remove('hidden')
      document.querySelector('#status').textContent = 'Font parsed'
    } catch (caught) {
      document.querySelector('#art').replaceChildren()
      error.textContent =
        caught instanceof module.SumiError ? `${caught.code}: ${caught.message}` : String(caught)
      error.classList.remove('hidden')
      document.querySelector('#status').textContent = 'Invalid font'
    }
  }

  function restore() {
    source.value = sampleFont
    render()
  }

  text.addEventListener('input', render)
  source.addEventListener('input', render)
  reset.addEventListener('click', restore)
  render()
  return () => {
    text.removeEventListener('input', render)
    source.removeEventListener('input', render)
    reset.removeEventListener('click', restore)
  }
}
