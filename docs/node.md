# Node.js

SumiJS supports Node.js 20 and newer. Use either ESM or CommonJS for text and image rendering.

```js
import { renderText } from '@blcklab/sumijs'

console.log(renderText('Node.js', { font: 'mini' }).toPlainText())
```

With CommonJS, load the same API with `require()`.

```js
const { renderText } = require('@blcklab/sumijs')

console.log(renderText('Node.js', { font: 'mini' }).toPlainText())
```

## Load an image or font file

- For images, install `sharp` and use [the Node image decoder](image-rendering.md#nodejs). It accepts file paths, HTTP(S) URL strings, buffers, byte arrays, and blobs.
- For `.flf` files, use [`loadFontFromFile()`](custom-fonts.md#load-a-file-in-nodejs).
- For user-supplied files or URLs, set request and decoding limits. See [security](security.md).
