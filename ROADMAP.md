# SumiJS Roadmap

SumiJS should grow through small, testable improvements. Keep the text core and CLI dependency-free, keep image decoding optional, and avoid large abstractions.

## Sprint 1 — readable built-in fonts

- [x] Preserve word separators in every layout.
- [x] Rework `slant` and `mini` for readable output.
- [x] Add reviewed visual fixtures for every built-in font and layout.
- [x] Verify the built distribution against the same fixtures.
- [x] Add a dependency-free browser smoke page and optional Chromium runner.

## Sprint 2 — compatibility and reliability

- [x] Parse tagged Unicode glyphs, legacy German glyphs, FIGlet layout bits, controlled smushing rules, and RTL metadata.
- [x] Measure combining sequences, CJK, emoji, clipping, frames, gradients, and SVG positions in terminal display columns.
- [x] Add deterministic Unicode, escaping, image-sampling, malformed-font, and dimension-sweep probes.
- [x] Add `fast`, `balanced`, and `detailed` image-quality presets while preserving the existing default through `balanced`.
- [x] Generate and verify a built-in font gallery from the built package.
- [x] Replace repeated per-entry bundling with shared TypeScript ESM/CommonJS output.

## Sprint 3 — release hardening

- [ ] Complete one networked `npm install && npm run check` run.
- [ ] Generate and commit `package-lock.json`.
- [x] Add an automated Chrome and Firefox WebDriver smoke gate for CI.
- [ ] Execute that browser gate on a runner containing ChromeDriver and Geckodriver.
- [ ] Run publint, Are the Types Wrong, ESLint, Prettier, Vitest, and esbuild checks from installed local dependencies.
- [x] Review the packed package and select `0.1.16` as the next release version.
- [x] Add and run an informational profile for all image-quality presets.
- [x] Add release-state checks for version, changelog, lockfile, and packed metadata.

## Sprint 4 — compatibility depth

- Expand legal FIGlet fixtures without increasing the default font bundle.
- Add browser integration coverage for cross-origin fetch failures and canvas fallbacks.
- Add more transparent, photographic, line-art, and gradient image fixtures.
- Profile large-image work in browser workers before adding any worker helper.
- Keep new adapters and font packs optional packages.

## Later — optional ecosystem

- Separate font packs.
- Additional image-decoder adapters.
- Browser worker helpers for large images.
- A standalone playground/editor built on the public JSON grid.
- Thin Vue, React, and vanilla helpers that do not change the core API.

## Fast development workflow

Use the smallest useful check while coding:

```bash
npm run check:fonts            # font, text, and formatter tests
npm run check:quick            # normal source changes
npm run build
npm run check:reliability      # deterministic edge cases against dist
npm run check                  # pull requests and releases
```

Release-only checks:

```bash
npm run check:browsers
npm run profile:image
npm run check:release-state
```

Only update reviewed output intentionally:

```bash
npm run fixtures:fonts:update
npm run docs:fonts:update
```

Do not pack the package or run every consumer check after each small edit. Reserve the complete gate for pull requests and releases.
