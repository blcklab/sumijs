# Errors

Use `SumiError.code` when handling a failure in code. The message is for the reader, and `details` or `cause` can give you more context.

```js
import { renderText, SumiError } from '@blcklab/sumijs'

try {
  renderText(input, options)
} catch (error) {
  if (error instanceof SumiError) {
    console.error(error.code, error.message)
  } else {
    throw error
  }
}
```

| Code | Meaning |
| --- | --- |
| `INVALID_OPTIONS` | An option or combination of options is invalid. |
| `INVALID_DIMENSIONS` | A requested dimension is invalid or too small for the layout. |
| `UNKNOWN_FONT` | The requested built-in font is unavailable. |
| `MALFORMED_FONT` | The FIGlet data is invalid, incomplete, or the font request returned an HTTP error. |
| `UNSUPPORTED_INPUT` | The renderer or decoder cannot read the input type. |
| `IMAGE_DECODER_REQUIRED` | Encoded input needs a decoder, or the Node decoder needs Sharp. |
| `IMAGE_DECODE_FAILED` | The decoder could not read the image. |
| `OUTPUT_TOO_LARGE` | The image or grid exceeds the configured size limits. |
| `UNSUPPORTED_FORMAT` | The requested output format is unavailable. |
| `FILE_ALREADY_EXISTS` | The CLI found an existing output file. |

See [troubleshooting](troubleshooting.md) for common fixes.
