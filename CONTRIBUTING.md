# Contributing to SumiJS

Small fixes can go straight to a pull request. Open an issue first if the change would affect the public API, existing output, or package imports.

## Local setup

Use Node.js 20 or 22, then run the quick checks.

```bash
npm ci
npm run check:quick
```

## Pull requests

- Add a test for bug fixes and behavior changes.
- Update [the docs](docs/index.md) when usage changes.
- Use public package imports in examples.
- Run `npm run check` before opening the pull request.
