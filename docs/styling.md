# Styling

Give a banner a solid color or a gradient. ANSI, HTML, SVG, and JSON carry the style through to the output.

```js
import { renderText } from '@blcklab/sumijs'

const art = renderText('SumiJS', {
  style: {
    gradient: ['#6366f1', '#ec4899', '#f59e0b'],
    gradientDirection: 'horizontal',
    bold: true,
  },
})

console.log(art.toANSI())
```

- Set `color` and `backgroundColor` with a hex value, `rgb(r,g,b)`, an RGB object, or a supported named color.
- Use two or more colors for a `gradient`. It can run `horizontal`, `vertical`, or `diagonal`. Set `gradientWhitespace: true` to color spaces too.
- Set `bold`, `dim`, `italic`, or `underline`. How these attributes look depends on the formatter and terminal.
- In the second argument to `renderImage()`, set `color: true` to sample colors from the image. Set `style.color` to use a single foreground color across the result.

See [output formats](output-formats.md) for formatter options.
