import type { StateNode } from '../../types.ts'
import { getEachConfig } from '../getEachConfig.ts'
import { matchesPayload } from './matchesPayload.ts'

/**
 * Vitest matcher: assert the wrapper carries `data-state-each` + `data-state-key`
 * matching expected `{ list, key }`. Partial match — extra keys ignored.
 */
export function toHaveEach(
  this: any,
  received: StateNode,
  expected: unknown,
): { pass: boolean; message: () => string } {
  const actual = getEachConfig(received)
  if (actual === null) {
    return {
      pass: false,
      message: () => `expected element to have data-state-each and data-state-key, but one was missing`,
    }
  }
  const pass = matchesPayload(actual, expected)
  return {
    pass,
    message: () =>
      this.isNot
        ? `expected NOT to have each config matching ${this.utils.printExpected(expected)}\nReceived: ${this.utils.printReceived(actual)}`
        : `expected each config to match ${this.utils.printExpected(expected)}\nReceived: ${this.utils.printReceived(actual)}`,
  }
}
