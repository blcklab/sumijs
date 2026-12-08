<p align="center">
 <img
  src="https://cdn.jsdelivr.net/gh/blcklab/sumijs@master/docs/logo.png"
  alt="SumiJS logo"
  width="110"
/>
</p>

# SumiJS

<p align="left">
  <img src="https://img.shields.io/npm/v/@blcklab/sumijs?style=flat-square" alt="npm version" />
  <img src="https://img.shields.io/npm/dm/@blcklab/sumijs?style=flat-square" alt="downloads" />
  <img src="https://github.com/blcklab/sumijs/actions/workflows/test.yml/badge.svg?style=flat-square" alt="tests" />
  <img src="https://img.shields.io/github/license/blcklab/sumijs?style=flat-square" alt="license" />
</p>

SumiJS turns text and images into ASCII art. Make a terminal banner, turn a logo into an SVG, or show the same art on a web page.

## Quick start

```bash
npm install @blcklab/sumijs
```

```js
import { renderText } from '@blcklab/sumijs'

const art = renderText('Hello', { font: 'slant' })

console.log(art.toPlainText())
```

Use the same result for ANSI color, HTML, SVG, or JSON.

## Command line

```bash
npx @blcklab/sumijs "Hello" --font slant
npx @blcklab/sumijs "Hello" --out hello.svg
```

The CLI requires Node.js 20 or newer. For images, see the [image guide](docs/image-rendering.md) for browser, Node.js, and raw pixel examples.

## Docs

- [Getting started](docs/getting-started.md)
- [Font gallery](docs/font-gallery.md)
- [Interactive playground](docs/playground.md)
- [API reference](docs/api-reference.md)
- [All guides](docs/index.md)

## License

[MIT](LICENSE)

### Font-independent pixel SVG

For mobile-safe `mini` or `block` artwork, use `result.toSVG({ mode: 'blocks' })`. This opt-in mode draws full and half blocks as SVG geometry, not text. See [output formats](docs/output-formats.md) for details and supported characters.
