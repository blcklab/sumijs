# Performance

- **Import the fonts you use.** For a single browser font, import `renderText` from `@blcklab/sumijs/text` and the font from its own subpath. See [fonts](fonts.md#import-a-single-font).
- **Reuse a render.** Call `toANSI()`, `toHTML()`, or `toSVG()` on the same result. Formatting reuses the grid.
- **Load custom fonts once.** Keep the parsed font if you will render with it again.
- **Size images for the display.** A 70-column preview can render at 70 columns. Try the `fast` preset for previews and cache results for repeated inputs.
- **Limit concurrent decoding.** Decoders can use substantial memory before the renderer applies grid limits. See [security](security.md#file-and-output-limits).
