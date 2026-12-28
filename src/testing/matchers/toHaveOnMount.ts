import type { StateNode } from '../../types.ts'
import { getOnMount } from '../getOnMount.ts'
import { matchesPayload } from './matchesPayload.ts'

/** Vitest matcher: assert `data-state-on-mount` payload matches expected. */
export function toHaveOnMount(
  this: any,
  received: StateNode,
  expected: unknown,
): { pass: boolean; message: () => string } {
  const actual = getOnMount(received)
  if (actual === null) {
    return {
      pass: false,
      message: () => `expected element to have data-state-on-mount, but the attribute was not present`,
    }
  }
  const normalized = typeof expected === 'string' ? { id: expected } : expected
  const pass = matchesPayload(actual, normalized)
  return {
    pass,
    message: () =>
      this.isNot
        ? `expected NOT to have onMount matching ${this.utils.printExpected(normalized)}\nReceived: ${this.utils.printReceived(actual)}`
        : `expected onMount to match ${this.utils.printExpected(normalized)}\nReceived: ${this.utils.printReceived(actual)}`,
  }
}
