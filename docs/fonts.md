# Fonts

SumiJS comes with five fonts. See the [font gallery](font-gallery.md) to compare them.

| Name      | Export   | Good for                   |
| --------- | -------- | -------------------------- |
| `block`   | `block`  | Headings and logos         |
| `slant`   | `slant`  | Slanted headings           |
| `shadow`  | `shadow` | Titles with a shadow       |
| `mini`    | `mini`   | Short labels in three rows |
| `three-d` | `threeD` | Decorative banners         |

## Pick a font by name

```js
import { renderText } from '@blcklab/sumijs'

const art = renderText('Docs', { font: 'mini' })
```

For a font picker, use `listFonts()` to get the names or `getBuiltInFont(name)` to get a font object.

## Import a single font

Import the text entry and one font module to keep the other fonts out of your browser bundle.

```js
import { mini } from '@blcklab/sumijs/fonts/mini'
import { renderText } from '@blcklab/sumijs/text'

const art = renderText('Docs', { font: mini })
```

Use [custom fonts](custom-fonts.md) to load a FIGlet `.flf` file.
