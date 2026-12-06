# Compatibility

- **Node.js** — version 20 or newer. Library imports support ESM and CommonJS, with matching TypeScript declarations.
- **Browser** — modern browsers for text and decoded-pixel rendering. The browser image adapter needs `createImageBitmap` and a canvas, plus `fetch` for URL input.
- **Node image files** — install the optional `sharp` peer dependency.

Use the documented [package entry points](package-entries.md) with your project's module system.

## Upgrades

While SumiJS is on `0.x`, minor releases may include breaking changes. Read the [changelog](../CHANGELOG.md) when upgrading. If you compare or snapshot the output exactly, use a lockfile and review generated assets after upgrading. Font and formatter fixes can change the art.

## Display width

SumiJS measures the grid in display columns. A combining sequence typically takes one column, and common CJK characters and emoji take two. This is why `AsciiGrid.width` can differ from the number of cells in a row.
