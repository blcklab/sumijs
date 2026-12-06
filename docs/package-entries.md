# Package entry points

Use `@blcklab/sumijs` for text and image rendering with all built-in fonts. The subpaths below start with `@blcklab/sumijs`.

| Subpath | Use it for |
| --- | --- |
| `/text` | Text rendering with the default `block` font or a font object |
| `/image` | Rendering RGBA pixels or using a supplied decoder |
| `/image/browser` | Decoding images in a browser |
| `/image/node` | Decoding images in Node.js with `sharp` |
| `/fonts` | The full font catalog and FIGlet parser |
| `/fonts/node` | Loading a FIGlet file in Node.js |
| `/fonts/block`, `/fonts/slant`, `/fonts/shadow`, `/fonts/mini`, `/fonts/three-d` | Importing one font |
| `/formatters` | Formatting a grid you already have |
| `/types` | Public TypeScript types |

For browser code, use the browser and shared entries. For Node.js usage, see the [ESM and CommonJS examples](node.md).
