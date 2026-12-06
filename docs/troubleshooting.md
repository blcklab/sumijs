# Troubleshooting

| Problem | What to check |
| --- | --- |
| `IMAGE_DECODER_REQUIRED` | Pass the [browser or Node decoder](image-rendering.md). For Node, install `sharp` in the project on the platform where it runs. |
| An image URL fails in the browser | Check the HTTP status, CORS headers, and the site's Content Security Policy. Confirm Canvas and `createImageBitmap` are available. |
| A banner clips or a word fails to wrap | Increase `width`, shorten the word, or use a smaller font such as `mini`. See the [overflow modes](text-rendering.md#set-a-width). |
| HTML or SVG columns drift | Use a monospaced font and preserve whitespace. For SVG, pass a `fontFamily` available where the SVG is rendered. |
| TypeScript or CommonJS cannot resolve an import | Check the [package entry points](package-entries.md). In TypeScript, use the resolution mode for your runtime or bundler. |
| The CLI refuses to write an output file | Review the path, then use `--force` if you want to replace the file or `--mkdir` to create missing parent directories. |
