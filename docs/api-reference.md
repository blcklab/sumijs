# API reference

## `renderText(input, options?)`

```ts
function renderText(input: string, options?: RenderTextOptions): RenderResult
```

Import from `@blcklab/sumijs` to choose a built-in font by name or pass a `SumiFont`. The `/text` entry accepts `'block'` or a font object.

| Option | What it does |
| --- | --- |
| `font` | Font name or object. Defaults to `block`. |
| `layout` | `full`, `fitted`, or `smushed`. Uses the font's preference by default. |
| `width`, `maxWidth` | Target width or maximum width in columns. |
| `align` | `left` (default), `center`, or `right`. |
| `overflow` | `preserve`, `clip`, or `wrap`. Defaults to `clip` with a width constraint and `preserve` otherwise. |
| `letterSpacing`, `lineSpacing` | Extra columns between glyphs or rows between lines. Both default to `0`. |
| `fallbackCharacter` | Glyph to try when a character is missing. Defaults to `'?'`. |
| `trim` | Trim outer blank rows and trailing row whitespace. Defaults to `true`. |
| `style`, `frame` | Options for [styling](styling.md) and [frames](frames-and-layout.md). |
| `defaultFormat` | Format for `toString()`. Defaults to `plain`. |

## `renderImage(input, options?)`

```ts
function renderImage(input: ImageInput, options?: RenderImageOptions): Promise<RenderResult>
```

Import from `@blcklab/sumijs` or `@blcklab/sumijs/image`. Pass RGBA pixels directly or give the renderer a `decoder` for encoded input.

| Option | What it does |
| --- | --- |
| `quality` | `fast`, `balanced` (default), or `detailed`. Explicit options override preset values. |
| `decoder` | An `ImageDecoder` for the input type. |
| `width`, `height` | Output dimensions. With neither set, width starts at the smaller of 80 and the source width. |
| `preserveAspectRatio` | Derive a missing dimension from the source ratio. Defaults to `true`. |
| `cellRatio` | Character cell width relative to height. Defaults to `0.5`. |
| `charset`, `characters` | A built-in character set or a custom ramp. The balanced preset uses `standard`. |
| `sampling` | `average` for area sampling or `nearest` for the closest pixel. The balanced preset uses `average`. |
| `invert`, `grayscale`, `color` | Invert tone, force grayscale, or emit cell colors. All default to `false`. |
| `background` | Background used when compositing transparent pixels. Defaults to black. |
| `transparentCharacter`, `alphaThreshold` | Glyph for pixels at or below the alpha cutoff. Defaults to a space and `0`. The cutoff ranges from `0` to `255`. |
| `contrast`, `brightness`, `gamma` | Adjust tone. Contrast is non-negative and defaults to `1` in the balanced preset. Brightness ranges from `-1` to `1` and defaults to `0`. Gamma is positive and defaults to `1`. |
| `threshold`, `dither` | Optional luminance cutoff from `0` to `1` and dithering. The balanced preset has dithering off. |
| `luminance` | Custom function called with the red, green, blue, and alpha channels. Defaults to relative luminance. |
| `style`, `frame` | Options for [styling](styling.md) and [frames](frames-and-layout.md). |
| `align`, `outputWidth` | Align the finished art within an output width. Alignment defaults to `left`. |
| `defaultFormat` | Format for `toString()`. Defaults to `plain`. |
| `limits` | Override the [image safety limits](security.md#file-and-output-limits). |

Use `createBrowserImageDecoder(options?)` from `@blcklab/sumijs/image/browser`. It accepts `fetch` and `requestInit` overrides. For Node.js, use `createNodeImageDecoder()` from `@blcklab/sumijs/image/node`.

## Fonts

Import `parseFont(source, name?)`, `loadFontFromURL(url, options?)`, `listFonts()`, or `getBuiltInFont(name)` from `@blcklab/sumijs/fonts`. Use `loadFontFromFile(path, name?)` from `@blcklab/sumijs/fonts/node` for a local file. See [built-in fonts](fonts.md) and [loading FIGlet fonts](custom-fonts.md) for examples.

A `SumiFont` has a name, a height, and a glyph map. Each glyph has the same number of rows as the font height. Optional fields hold baseline, hardblank, layout, smush rules, and print direction.

## `RenderResult`

```ts
interface RenderResult {
  readonly grid: AsciiGrid
  readonly width: number
  readonly height: number
  toString(options?: StringFormatOptions): string
  toPlainText(options?: PlainTextOptions): string
  toANSI(options?: ANSIFormatOptions): string
  toHTML(options?: HTMLFormatOptions): string
  toSVG(options?: SVGFormatOptions): string
  toJSON(): SerializableAsciiGrid
}
```

Width is measured in [display columns](compatibility.md#display-width). See [output formats](output-formats.md) for formatter options.

## Standalone formatters

Import `formatPlain`, `formatANSI`, `formatHTML`, `formatSVG`, and `formatJSON` from `@blcklab/sumijs/formatters` to format an `AsciiGrid` directly. Pass the grid as the first argument. All except `formatJSON` accept the same formatter options as the matching result method.

Use `import type` with `@blcklab/sumijs/types` for public types.
