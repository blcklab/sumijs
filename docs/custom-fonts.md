# Custom FIGlet fonts

Load a `.flf` file once and reuse the returned font with `renderText()`. Give it a name if you want to identify it in the rendered grid.

## Parse a font string

```js
import { parseFont } from '@blcklab/sumijs/fonts'
import { renderText } from '@blcklab/sumijs/text'

const font = parseFont(fontSource, 'brand')
const art = renderText('Brand', { font })
```

## Load a URL in the browser

```js
import { loadFontFromURL } from '@blcklab/sumijs/fonts'

const font = await loadFontFromURL('/fonts/brand.flf', { name: 'brand' })
```

For another origin, configure CORS. You can also pass a custom `fetch` function in the options.

## Load a file in Node.js

```js
import { loadFontFromFile } from '@blcklab/sumijs/fonts/node'

const font = await loadFontFromFile('./assets/brand.flf', 'brand')
```

## Supported FIGlet features

SumiJS renders horizontal banners and supports full, fitted, and smushed layouts, smush rules, and right-to-left print direction. The parser reads standard ASCII, legacy German glyphs, and code-tagged Unicode glyphs. Invalid font data throws a [`MALFORMED_FONT` error](errors.md).
