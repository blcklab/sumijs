declare module 'vitest' {
  interface Assertion<T = unknown> {
    toBe(expected: unknown): void
    toEqual(expected: unknown): void
    toContain(expected: unknown): void
    toMatch(expected: RegExp | string): void
    toBeGreaterThan(expected: number): void
    toBeLessThan(expected: number): void
    toThrow(expected?: unknown): void
    readonly rejects: Assertion<Awaited<T>>
    readonly resolves: Assertion<Awaited<T>>
    readonly not: Assertion<T>
  }

  export function describe(name: string, callback: () => void): void
  export function it(name: string, callback: () => void | Promise<void>): void
  export function expect<T>(value: T): Assertion<T>
}

declare module 'vitest/config' {
  export function defineConfig<T>(config: T): T
}
