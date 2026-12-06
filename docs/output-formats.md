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

## JSON and string output

```js
const json = JSON.stringify(art.toJSON())
const svg = art.toString({ format: 'svg', svg: { title: 'SumiJS' } })
```

`toString()` uses the render's `defaultFormat` when no format is supplied. The default is `plain`.
