function createGradient(width, height) {
  const data = new Uint8ClampedArray(width * height * 4)
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const offset = (y * width + x) * 4
      const wave = (Math.sin(x / 7) + 1) * 34
      const value = Math.max(0, Math.min(255, Math.round((x / (width - 1)) * 190 + wave)))
      data[offset] = value
      data[offset + 1] = value
      data[offset + 2] = value
      data[offset + 3] = 255
    }
  }
  return { width, height, data }
}

export async function run({ module }) {
  const width = document.querySelector('#width')
  const invert = document.querySelector('#invert')
  const image = createGradient(160, 48)

  async function render() {
    const gallery = document.querySelector('#gallery')
    gallery.replaceChildren()
    for (const charset of Object.keys(module.CHARACTER_SETS)) {
      const result = await module.renderImage(image, {
        width: Number(width.value),
        preserveAspectRatio: true,
        charset,
        invert: invert.checked,
      })
      const card = document.createElement('article')
      card.className = 'card'
      card.innerHTML = `<h3>${charset} · ${module.CHARACTER_SETS[charset]}</h3>${result.toHTML({ ariaLabel: `${charset} character set` })}`
      gallery.append(card)
    }
    document.querySelector('#width-value').textContent = width.value
    document.querySelector('#status').textContent = '5 ramps'
  }

  width.addEventListener('input', render)
  invert.addEventListener('input', render)
  await render()
  return () => {
    width.removeEventListener('input', render)
    invert.removeEventListener('input', render)
  }
}
