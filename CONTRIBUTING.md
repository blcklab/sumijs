# Contributing to SumiJS

Thank you for improving SumiJS.

## Before opening a change

Use an issue for behavior changes that affect public APIs, output compatibility, security boundaries, or package entry points. Small fixes can proceed directly through a focused pull request.

## Local setup

```bash
npm install
npm run check:quick
```

Use `npm ci` after the repository has a committed lockfile. Node.js 20 and 22 are tested in CI.

## Font changes

Run the focused suite while editing fonts or layout behavior:

```bash
npm run check:fonts
```

When a font-output change is intentional, inspect the generated text before accepting it:

```bash
npm run fixtures:fonts:update
npm run check:fonts
```

The fixtures cover words, the alphabet, numbers, and punctuation across all three layout modes. Do not update them merely to make a failing test pass.

## Reliability probes

After building, run the deterministic edge-case probe when changing rendering, escaping, image sampling, or font parsing:

```bash
npm run build
npm run check:reliability
```

It uses a fixed seed, so failures are reproducible and do not add a fuzzing dependency.

## Browser adapter changes

The browser smoke page uses only the built distribution and a real browser:

```bash
npm run build
npm run check:browser
```

Set `SUMIJS_CHROMIUM_BIN` when Chromium is not on `PATH`. The command is separate from the normal fast checks so browser startup does not slow ordinary development. Open `test/browser/index.html` through a local static server for a manual Firefox check.

## Pull requests

- Keep runtime dependencies out of the text and decoded-image core.
- Preserve browser and Node adapter boundaries.
- Add tests for behavior changes and regressions.
- Update `/docs` for public behavior changes.
- Do not import internal `src` or `dist` paths in public examples.
- Keep generated output out of commits unless it is an intentional fixture.

The full release gate must pass before merge.

## Build architecture

The distribution build uses TypeScript directly to emit shared ESM and CommonJS module trees plus matching declarations. Do not reintroduce per-entry bundling unless measurements show a real consumer benefit; the shared-module build is smaller, faster, and remains tree-shakeable.
