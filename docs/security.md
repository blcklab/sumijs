# Security

SumiJS escapes text and attributes in HTML and SVG and validates colors before writing styles. Insert the generated output directly and keep other untrusted markup separate.

## Remote files

If users can supply image or font URLs, your app controls which destinations are allowed. For server-side requests, restrict destinations and redirects, block private-network addresses, and set request timeouts and response size limits. Keep credentials scoped to trusted origins.

## File and output limits

SumiJS checks decoded source pixels and output dimensions before allocating the grid. The defaults are 40 million source pixels, 2,000 columns, 2,000 rows, and 1 million output cells. You can lower these with `limits` in [`renderImage()`](api-reference.md#renderimageinput-options).

Cap uploads and response sizes before decoding. Image decoders may allocate memory before SumiJS sees the pixels. Cap downloaded font sizes before parsing them too.

## Report a vulnerability

Use the [private reporting instructions](../SECURITY.md).
