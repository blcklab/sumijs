# Image rendering

Use `renderImage()` to turn pixels into characters. Pick the decoder for your environment when you start with an image file or URL.

## Browser

```js
import { renderImage } from '@blcklab/sumijs/image'
import { createBrowserImageDecoder } from '@blcklab/sumijs/image/browser'

const art = await renderImage('/logo.png', {
  decoder: createBrowserImageDecoder(),
  width: 72,
  color: true,
})
```

The browser decoder accepts a URL string, a Blob, or bytes. See the [browser guide](browser.md) for Canvas and CORS requirements.

## Node.js

Install `sharp` to decode image files in Node.js.

```bash
npm install sharp
```

```js
import { renderImage } from '@blcklab/sumijs/image'
import { createNodeImageDecoder } from '@blcklab/sumijs/image/node'

const art = await renderImage('./logo.png', {
  decoder: createNodeImageDecoder(),
  width: 72,
})

console.log(art.toPlainText())
```

## Pixels you already have

Pass RGBA data directly, including `ImageData` from a canvas.

```js
import { renderImage } from '@blcklab/sumijs/image'

const art = await renderImage(
  {
    width: 2,
    height: 1,
    data: new Uint8ClampedArray([0, 0, 0, 255, 255, 255, 255, 255]),
  },
  { width: 2, height: 1, characters: ' .#' },
)
```

## Adjust the result

- Set `width` or `height` to fit the display. With aspect ratio enabled, SumiJS calculates the missing dimension and uses `cellRatio` (default `0.5`) to account for tall character cells. With neither dimension set, width starts at the smaller of 80 columns and the source width.
- Start with `quality: 'balanced'`. Try `fast` for previews or `detailed` for more texture. Explicit options override the preset.
- Choose `charset: 'minimal'`, `'standard'`, `'detailed'`, `'blocks'`, or `'binary'`. For a custom `characters` ramp, list glyphs from light to dense and use one-column glyphs.
- Use `sampling: 'nearest'` for hard pixel edges. The default `average` samples the area under each output cell.
- Set `color: true` for sampled foreground colors. Pixels at or below `alphaThreshold` use `transparentCharacter`.

The [API reference](api-reference.md#renderimageinput-options) lists tone controls, color settings, and dimensions. See [security](security.md#file-and-output-limits) for limits to use with uploads.
