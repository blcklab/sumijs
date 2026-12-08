# Changelog

All notable changes to SumiJS are documented here.

## Unreleased

## 0.1.21

- Added opt-in font-independent SVG block rendering for the `mini` and `block` fonts.
- Kept the default text-based SVG, HTML, ANSI and plain-text output unchanged.

## 0.1.16 - 2026-07-25

### Added

- Added dependency-free terminal display-width handling for combining marks, CJK characters, emoji, alignment, clipping, frames, gradients, and SVG positioning.
- Added FIGlet compatibility fixtures for code-tagged Unicode glyphs, legacy German glyphs, full-layout metadata, controlled smushing rules, and right-to-left print direction.
- Added `fast`, `balanced`, and `detailed` image-quality presets without adding a second sampler or runtime dependency.
- Added a generated built-in font gallery verified against the built distribution.
- Added deterministic output-dimension sweeps and wide-Unicode regression coverage.
- Added a dependency-free WebDriver browser gate for Chrome and Firefox on GitHub-hosted runners.
- Added an image-preset profiling command for release-time performance comparison.
- Added release-state validation for package identity, versioned changelog entries, lockfile consistency, and packed metadata.

### Changed

- `AsciiGrid.width` now consistently represents terminal display columns; for wide graphemes it may differ from a row array's cell count.
- Image character ramps now reject multi-column graphemes so requested image dimensions remain predictable.
- The build now emits shared ESM, CommonJS, and declaration modules directly with TypeScript instead of rebundling every public entry.
- Selected `0.1.16` as the next release version so unreleased work is never republished as `0.1.15`.

### Development

- Added reviewed visual regression fixtures for all five built-in fonts across full, fitted, and smushed layouts.
- Added a distribution-level font fixture check and an explicit fixture update command.
- Added a dependency-free browser adapter smoke page and optional Chromium runner.
- Added a deterministic built-package reliability probe for Unicode, escaping, image sampling, and malformed fonts.
- Expanded the local Vitest type shim so strict type checking covers asynchronous assertions and configuration.
- Documented a faster font-development workflow so full package checks remain reserved for pull requests and releases.
- Added dependency-free package graph sizing so bundle budgets remain meaningful with shared module output.
- Added a dedicated browser CI job that validates the same built package in Chrome and Firefox.

## 0.1.15

### Fixed

- Rebuilt `slant` spacing so glyph rows stay normalized and readable.
- Replaced the old dot-based `mini` font with a real three-row half-block font.
- Changed built-in fonts to readable full spacing by default while keeping fitted and smushed modes available.
- Preserved explicit spaces between words in every layout mode.
- Corrected center and right clipping so alignment selects the expected part of oversized output.
- Added stricter frame, ANSI, image-dimension, luminance, safety-limit, and CLI option validation.
- Added SVG support for dim styling and improved SVG element structure.
- Added Blob-like input support to browser and Node image adapters.

### Development

- Added `npm run check:fonts` for fast font and text work.
- Added `npm run check:quick` for normal development.
- Kept `npm run check` as the complete release gate.
- Made normal CI install dependencies without requiring a lockfile, while keeping publishing blocked until `package-lock.json` is committed.
- Prevented the publish workflow from running the complete release gate twice.

## 0.1.0

### Added

- Published as the public scoped npm package `@blcklab/sumijs`.
- FIGlet-inspired text renderer with five built-in fonts.
- Full, fitted, and collision-aware smushed layout modes.
- Immutable shared ASCII grid and render-result API.
- Plain text, ANSI, HTML, SVG, and JSON formatters.
- Gradient styling, alignment, sizing, frames, padding, and margins.
- Image sampling with luminance mapping, color, alpha handling, corrections, thresholding, and dithering.
- Separate browser and optional Sharp-based Node image decoders.
- Zero-runtime-dependency CLI.
- ESM, CommonJS, declarations, subpath exports, tests, CI, package checks, and examples.
