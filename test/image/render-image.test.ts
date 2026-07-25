import { describe, expect, it } from 'vitest'
import { renderImage } from '../../src/image.js'
import type { DecodedImage } from '../../src/types.js'

function image(pixels: readonly number[], width: number, height: number): DecodedImage {
  return { width, height, data: new Uint8ClampedArray(pixels) }
}

const blackWhite = image([0, 0, 0, 255, 255, 255, 255, 255], 2, 1)

describe('renderImage', () => {
  it('maps brightness to a custom ramp', async () => {
    const result = await renderImage(blackWhite, {
      width: 2,
      height: 1,
      characters: ' .#',
      sampling: 'nearest',
    })
    expect(result.toPlainText({ preserveTrailingWhitespace: true })).toBe('# ')
  })

  it('supports inversion and color cells', async () => {
    const normal = await renderImage(blackWhite, { width: 2, height: 1, characters: ' .#' })
    const inverted = await renderImage(blackWhite, {
      width: 2,
      height: 1,
      characters: ' .#',
      invert: true,
      color: true,
    })
    expect(normal.toPlainText({ preserveTrailingWhitespace: true })).not.toBe(
      inverted.toPlainText({ preserveTrailingWhitespace: true }),
    )
    expect(inverted.grid.rows[0]?.[0]?.foreground).toBe('#000000')
  })

  it('handles transparency and alpha thresholds', async () => {
    const transparent = image([255, 0, 0, 0], 1, 1)
    const result = await renderImage(transparent, {
      width: 1,
      height: 1,
      transparentCharacter: '_',
      alphaThreshold: 1,
    })
    expect(result.toPlainText()).toBe('_')
  })

  it('rejects dimensions that round to zero and invalid luminance results', async () => {
    await expect(renderImage(blackWhite, { width: 0.1 })).rejects.toThrow()
    await expect(
      renderImage(blackWhite, { width: 1, height: 1, luminance: () => Number.NaN }),
    ).rejects.toThrow()
  })

  it('rejects invalid transparent characters and safety limits', async () => {
    await expect(
      renderImage(blackWhite, { width: 1, height: 1, transparentCharacter: '__' }),
    ).rejects.toThrow()
    await expect(
      renderImage(blackWhite, { width: 1, height: 1, limits: { maxOutputCells: 0 } }),
    ).rejects.toThrow()
  })

  it('offers lightweight quality presets while preserving balanced defaults', async () => {
    const balanced = await renderImage(blackWhite, { width: 2, height: 1 })
    const explicit = await renderImage(blackWhite, {
      width: 2,
      height: 1,
      sampling: 'average',
      charset: 'standard',
      dither: false,
    })
    const fast = await renderImage(blackWhite, { width: 2, height: 1, quality: 'fast' })
    const detailed = await renderImage(blackWhite, { width: 2, height: 1, quality: 'detailed' })
    expect(balanced.toJSON()).toEqual(explicit.toJSON())
    expect(fast.width).toBe(2)
    expect(detailed.width).toBe(2)
  })

  it('rejects wide image-ramp graphemes that would break requested dimensions', async () => {
    await expect(
      renderImage(blackWhite, { width: 2, height: 1, characters: ' 🌙' }),
    ).rejects.toThrow()
  })

  it('rejects unsafe output dimensions before allocation', async () => {
    let thrown = false
    try {
      await renderImage(blackWhite, { width: 100, height: 100, limits: { maxOutputCells: 10 } })
    } catch {
      thrown = true
    }
    expect(thrown).toBe(true)
  })
})
