export function run({ module }) {
  const text = document.querySelector('#text')
  const rowSelect = document.querySelector('#row')
  let json

  function drawRow() {
    const row = json.rows[Number(rowSelect.value)] ?? []
    const body = document.querySelector('#cells')
    body.replaceChildren()
    row.forEach((cell, index) => {
      const tr = document.createElement('tr')
      for (const value of [
        index,
        cell.character === ' ' ? 'SPACE' : cell.character,
        cell.foreground ?? '—',
        cell.bold === true ? 'yes' : 'no',
      ]) {
        const td = document.createElement('td')
        td.textContent = String(value)
        tr.append(td)
      }
      body.append(tr)
    })
  }

  function render() {
    const result = module.renderText(text.value || ' ', {
      font: 'mini',
      style: { gradient: ['#60a5fa', '#f472b6'], bold: true },
    })
    json = result.toJSON()
    document.querySelector('#art').innerHTML = result.toHTML({
      ariaLabel: 'Serializable grid preview',
    })
    rowSelect.replaceChildren(
      ...json.rows.map((_, index) => new Option(`Row ${index + 1}`, String(index))),
    )
    document.querySelector('#version').textContent = String(json.version)
    document.querySelector('#dimensions').textContent = `${json.width} × ${json.height}`
    document.querySelector('#source-type').textContent = json.metadata.source
    drawRow()
    document.querySelector('#status').textContent = `${json.rows.flat().length} cells`
  }

  text.addEventListener('input', render)
  rowSelect.addEventListener('input', drawRow)
  render()
  return () => {
    text.removeEventListener('input', render)
    rowSelect.removeEventListener('input', drawRow)
  }
}
