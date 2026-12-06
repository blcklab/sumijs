# Getting started

Install SumiJS in a Node.js 20+ project or a web app.

```bash
npm install @blcklab/sumijs
```

## Make a banner

```js
import { renderText } from '@blcklab/sumijs'

const art = renderText('Hello', { font: 'slant', layout: 'fitted' })

console.log(art.toPlainText())
```

Pick another style in the [font gallery](font-gallery.md).

## Show it on a page

Use the same result to make HTML. `toHTML()` includes a `<pre>` so the rows stay aligned.

```js
const target = document.querySelector('#ascii-logo')

if (target) {
  target.innerHTML = art.toHTML({ ariaLabel: 'Hello' })
}
```

Call `art.toSVG()` when you want a standalone SVG. See [output formats](output-formats.md) for ANSI and JSON examples.

## Try it in a terminal

```bash
npx @blcklab/sumijs "Hello" --out hello.svg
```

See the [CLI guide](cli.md) for more commands, or follow the [image guide](image-rendering.md) to convert an image.
