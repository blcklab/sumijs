# Publishing SumiJS

This file is for repository maintainers. Product usage belongs in `/docs`.

The public npm package is `@blcklab/sumijs`; the CLI executable remains `sumijs`.

## Release requirements

- Use Node.js 20 or 22.
- Keep `package-lock.json` committed.
- Confirm the changelog describes user-visible changes.
- Run `npm ci` from a clean checkout.
- Run `npm run check` once.
- Run `npm run check:browsers` on a runner with ChromeDriver and Geckodriver.
- Run `npm run check:release-state` before tagging.
- Inspect `npm pack --dry-run`.

## Publish through GitHub Actions

1. Update the version in `package.json`.
2. Update `CHANGELOG.md`.
3. Merge the release commit into the default branch.
4. Create and push a tag that exactly matches `v<package version>`.

Example for version `0.1.16`:

```bash
git tag v0.1.16
git push origin v0.1.16
```

The workflow verifies the tag, runs the complete release gate, then publishes with npm provenance. The publish command skips lifecycle scripts because the complete gate has already run explicitly.

## Required repository configuration

- Add `NPM_TOKEN` as an environment secret.
- Create the `npm` GitHub environment if environment protection is desired.
- Grant the workflow `id-token: write` for provenance.

Never publish by bypassing a failing release check.
