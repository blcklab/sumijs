# Text rendering

`renderText()` turns a string into a grid. Newlines make separate banner lines.

```js
import { renderText } from '@blcklab/sumijs'

const art = renderText('Build\nShip', {
  font: 'shadow',
  layout: 'fitted',
  lineSpacing: 1,
})

console.log(art.toPlainText())
```

## Fit the text

| Layout    | What it does                                                         |
| --------- | -------------------------------------------------------------------- |
| `full`    | Keeps space between letters. This is the default for built-in fonts. |
| `fitted`  | Overlaps blank columns between glyphs.                               |
| `smushed` | Combines compatible glyph edges for a tighter fit.                   |

All three layouts keep spaces between words. Use `letterSpacing` for extra horizontal space and `lineSpacing` for blank rows between lines. Both accept non-negative integers.

## Set a width

```js
const art = renderText('Build and ship', {
  font: 'mini',
  width: 48,
  align: 'center',
  overflow: 'wrap',
})
```

- `width` sets the target width. `maxWidth` caps the width without adding padding.
- `align` accepts `left`, `center`, or `right`.
- `overflow: 'clip'` is the default with a width constraint. Use `preserve` to keep wider content or `wrap` to wrap at word boundaries. Wrapping needs enough room for the widest word.

## Fill in missing characters

SumiJS tries the uppercase glyph before using `fallbackCharacter`, which defaults to `?`. Use `trim: false` to keep the full font canvas.

See [fonts](fonts.md), [frames](frames-and-layout.md), and [styling](styling.md) for more ways to shape the result.
