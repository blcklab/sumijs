# Fonts

SumiJS ships five built-in fonts as independent modules.

| Font name | Export   | Entry point                     | Typical use                |
| --------- | -------- | ------------------------------- | -------------------------- |
| `block`   | `block`  | `@blcklab/sumijs/fonts/block`   | General headings and logos |
| `slant`   | `slant`  | `@blcklab/sumijs/fonts/slant`   | Readable italic headings   |
| `shadow`  | `shadow` | `@blcklab/sumijs/fonts/shadow`  | Dimensional titles         |
| `mini`    | `mini`   | `@blcklab/sumijs/fonts/mini`    | Three-row compact labels   |
| `three-d` | `threeD` | `@blcklab/sumijs/fonts/three-d` | Decorative banners         |

## Import one font

```ts
import { renderText } from '@blcklab/sumijs/text'
import { mini } from '@blcklab/sumijs/fonts/mini'

const result = renderText('DOCS', { font: mini })
```

This is the recommended pattern for browser applications because unused fonts never enter the module graph.

## Import the complete font catalog

```ts
import {
  block,
  builtInFonts,
  getBuiltInFont,
  listFonts,
  mini,
  shadow,
  slant,
  threeD,
} from '@blcklab/sumijs/fonts'
```

The aggregate entry is useful for font pickers, interactive playgrounds, and CLI-like interfaces.

```ts
for (const name of listFonts()) {
  const font = getBuiltInFont(name)
  console.log(renderText(name, { font }).toPlainText())
}
```

`getBuiltInFont()` throws `UNKNOWN_FONT` for an unsupported name.

## Font object shape

A `SumiFont` contains a name, height, optional baseline and hardblank metadata, a preferred layout, and a glyph map.

```ts
interface SumiFont {
  readonly name: string
  readonly height: number
  readonly baseline?: number
  readonly hardblank?: string
  readonly horizontalLayout?: 'full' | 'fitted' | 'smushed'
  readonly glyphs: Readonly<Record<string, readonly string[]>>
}
```

Every glyph must contain the same number of rows as the font height. `horizontalSmushRules` and `printDirection` preserve compatible FIGlet layout metadata when available. Use [Custom FIGlet fonts](custom-fonts.md) when loading external `.flf` files.

See the generated [built-in font gallery](font-gallery.md) for reviewed output from every font and layout.

## Readable defaults

Built-in fonts prefer `full` layout by default, which keeps a visible column between letters. Explicit input spaces are preserved in `full`, `fitted`, and `smushed` layouts, so separate words remain visually separate. Use `layout: 'fitted'` or `layout: 'smushed'` only when a narrower banner is more important than maximum readability.

## Maintaining built-in fonts

The repository stores reviewed visual fixtures for every built-in font in all three layout modes. Each fixture contains a word-spacing sample, the alphabet, numbers, and punctuation.

Use the focused checks during development:

```bash
npm run check:fonts
```

After an intentional output change, regenerate and inspect the fixtures before committing them:

```bash
npm run fixtures:fonts:update
npm run check:fonts
```

A changed fixture is an API-visible rendering change. Do not regenerate fixtures to hide an accidental regression.
