import type { StateNode } from '../../types.ts'
import { getOnChange } from '../getOnChange.ts'
import { matchesPayload } from './matchesPayload.ts'

/** Vitest matcher: assert `data-state-on-change` payload matches expected. */
export function toHaveOnChange(
  this: any,
  received: StateNode,
  expected: unknown,
): { pass: boolean; message: () => string } {
  const actual = getOnChange(received)
  if (actual === null) {
    return {
      pass: false,
      message: () => `expected element to have data-state-on-change, but the attribute was not present`,
    }
  }
  const normalized = typeof expected === 'string' ? { id: expected } : expected
  const pass = matchesPayload(actual, normalized)
  return {
    pass,
    message: () =>
      this.isNot
        ? `expected NOT to have onChange matching ${this.utils.printExpected(normalized)}\nReceived: ${this.utils.printReceived(actual)}`
        : `expected onChange to match ${this.utils.printExpected(normalized)}\nReceived: ${this.utils.printReceived(actual)}`,
  }
}
