# Output formats

Use any of these methods on a `RenderResult`. Each reads the same rendered grid.

| Method          | Returns                                                             |
| --------------- | ------------------------------------------------------------------- |
| `toPlainText()` | Plain text for logs or files                                        |
| `toANSI()`      | Text with terminal colors and styles                                |
| `toHTML()`      | HTML wrapped in a `<pre>` by default                                |
| `toSVG()`       | A standalone SVG string                                             |
| `toJSON()`      | A versioned grid object with dimensions, rows, styles, and metadata |

## Terminal output

```js
console.log(art.toANSI({ colorLevel: 3 }))
```

Color levels are `0` for plain output, `1` for basic colors, `2` for 256 colors, and `3` for truecolor. Both plain text and ANSI support `lineEnding`, `finalNewline`, and `preserveTrailingWhitespace`.

## HTML and SVG

```js
const html = art.toHTML({ className: 'brand-art', ariaLabel: 'SumiJS' })
const svg = art.toSVG({
  fontFamily: 'ui-monospace, monospace',
  title: 'SumiJS',
})
```

Use `includePre: false` when you already have a `<pre>`. Use `inlineStyles: false` to emit CSS classes for styled cells when your Content Security Policy blocks inline styles. For labels and text equivalents, see [accessibility](accessibility.md).

## Font-independent block SVG

For `mini` and `block` fonts, use `mode: 'blocks'` to draw the original full and half-block cells as SVG rectangles instead of font glyphs. This avoids platform-specific monospace and Unicode fallback-font metrics, including on mobile browsers.

```js
import { renderText } from '@blcklab/sumijs/text'
import { mini } from '@blcklab/sumijs/fonts/mini'

const svg = renderText('AVELURS TINIO', {
  font: mini,
  layout: 'full',
  style: { gradient: ['#ddd6fe', '#93c5fd'] },
}).toSVG({ mode: 'blocks', fontSize: 10, lineHeight: 0.86 })
```

The SVG keeps the original grid, foreground and background colors, dim opacity, accessible label, title and description. `fontSize`, `lineHeight` and `letterSpacing` define cell dimensions; `fontFamily` has no effect in blocks mode. Scale the SVG with CSS `max-width: 100%; height: auto` to fit a container without changing its aspect ratio.

This mode supports spaces, `█`, `▀` and `▄`. It rejects other glyphs (including ordinary text and box-drawing frames) and bold, italic or underline styles rather than silently changing their appearance. For other fonts or mixed-character output, use the default `mode: 'text'` or existing HTML formatter.

## JSON and string output

```js
const json = JSON.stringify(art.toJSON())
const svg = art.toString({ format: 'svg', svg: { title: 'SumiJS' } })
```

`toString()` uses the render's `defaultFormat` when no format is supplied. The default is `plain`.
