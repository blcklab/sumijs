import { spawnSync } from 'node:child_process'
import { describe, expect, it } from 'vitest'

const cli = new URL('../../src/cli/main.ts', import.meta.url)

function run(args: readonly string[], input?: string) {
  return spawnSync(process.execPath, ['--import', 'tsx', cli.pathname, ...args], {
    encoding: 'utf8',
    ...(input === undefined ? {} : { input }),
  })
}

describe('CLI', () => {
  it('renders positional text', () => {
    const result = run(['HELLO', '--format', 'plain'])
    expect(result.status).toBe(0)
    expect(result.stdout.length).toBeGreaterThan(0)
    expect(result.stderr).toBe('')
  })

  it('lists fonts and displays help', () => {
    const fonts = run(['--list-fonts'])
    const help = run(['--help'])
    expect(fonts.stdout).toContain('block')
    expect(help.stdout).toContain('Usage:')
  })

  it('accepts piped stdin', () => {
    const result = run(['--format', 'plain'], 'HELLO\n')
    expect(result.status).toBe(0)
    expect(result.stdout.length).toBeGreaterThan(0)
  })



  it('rejects image-only flags in text mode', () => {
    const quality = run(['HELLO', '--quality', 'fast'])
    const bareColor = run(['HELLO', '--color'])
    expect(quality.status).toBe(1)
    expect(quality.stderr).toContain('requires --image')
    expect(bareColor.status).toBe(1)
    expect(bareColor.stderr).toContain('requires a color value')
  })

  it('validates image quality presets', () => {
    const invalid = run(['--image', 'missing.png', '--quality', 'ultra'])
    expect(invalid.status).toBe(1)
    expect(invalid.stderr).toContain('Invalid --quality value')
  })

  it('rejects incomplete gradient and frame options', () => {
    const gradient = run(['HELLO', '--gradient', '#ff0000'])
    const direction = run(['HELLO', '--gradient-direction', 'horizontal'])
    const titleAlign = run(['HELLO', '--frame-title-align', 'center'])

    expect(gradient.status).toBe(1)
    expect(gradient.stderr).toContain('at least two')
    expect(direction.status).toBe(1)
    expect(direction.stderr).toContain('requires --gradient')
    expect(titleAlign.status).toBe(1)
    expect(titleAlign.stderr).toContain('requires --frame-title')
  })
})
