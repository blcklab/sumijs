import assert from 'node:assert/strict'
import { access, readFile } from 'node:fs/promises'
import { spawnSync } from 'node:child_process'

const packageJson = JSON.parse(await readFile('package.json', 'utf8'))
assert.equal(packageJson.name, '@blcklab/sumijs', 'unexpected package name')
assert.match(
  packageJson.version,
  /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/u,
  'package version must be valid semver',
)

await access('package-lock.json').catch(() => {
  throw new Error('package-lock.json is required for a release. Run npm install and commit it.')
})
const packageLock = JSON.parse(await readFile('package-lock.json', 'utf8'))
assert.equal(
  packageLock.name,
  packageJson.name,
  'lockfile package name does not match package.json',
)
assert.equal(
  packageLock.version,
  packageJson.version,
  'lockfile package version does not match package.json',
)
const rootPackage = packageLock.packages?.['']
assert.ok(rootPackage, 'lockfile does not contain a root package record')
assert.equal(rootPackage.name, packageJson.name, 'lockfile root package name does not match')
assert.equal(
  rootPackage.version,
  packageJson.version,
  'lockfile root package version does not match',
)

const changelog = await readFile('CHANGELOG.md', 'utf8')
assert.match(
  changelog,
  new RegExp(`^## ${packageJson.version}(?:\\s|$)`, 'mu'),
  `CHANGELOG.md must contain a section for ${packageJson.version}`,
)

const packed = spawnSync('npm', ['pack', '--json', '--dry-run', '--ignore-scripts'], {
  encoding: 'utf8',
  shell: false,
})
assert.equal(packed.status, 0, packed.stderr)
const packInfo = JSON.parse(packed.stdout)[0]
assert.equal(packInfo?.name, packageJson.name, 'packed package name does not match package.json')
assert.equal(
  packInfo?.version,
  packageJson.version,
  'packed package version does not match package.json',
)
assert.ok(
  packInfo?.files?.some((file) => file.path === 'README.md'),
  'README.md is not packed',
)
assert.ok(
  packInfo?.files?.some((file) => file.path === 'LICENSE'),
  'LICENSE is not packed',
)
assert.ok(
  packInfo?.files?.some((file) => file.path === 'dist/cli/main.js' && file.mode === 493),
  'packed CLI is not executable',
)

process.stdout.write(
  `release state is consistent for ${packageJson.name}@${packageJson.version} ` +
    `(${packInfo.files.length} files)\n`,
)
