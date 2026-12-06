# Browser

Import the text entry and the font you want to use.

```js
import { block } from '@blcklab/sumijs/fonts/block'
import { renderText } from '@blcklab/sumijs/text'

const art = renderText('Create', { font: block })
const target = document.querySelector('#logo')

if (target) {
  target.innerHTML = art.toHTML({ ariaLabel: 'Create' })
}
```

Use a monospaced font on the generated `<pre>` to keep the columns aligned. If your Content Security Policy blocks inline styles, pass `inlineStyles: false` and use an approved stylesheet.

## Decode an image

Use `createBrowserImageDecoder()` with `renderImage()`. The decoder uses `fetch` for URL strings and requires `createImageBitmap` and a 2D canvas. It also works in workers with `OffscreenCanvas` and `createImageBitmap`. Cross-origin images and fonts need CORS headers from the asset server.

You can import the decoder during server rendering and call it in the browser. See the [image guide](image-rendering.md#browser) for a working example.
