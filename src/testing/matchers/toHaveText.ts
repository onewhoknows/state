// state/src/testing/matchers/toHaveText.ts

import { getSetText } from '../getSetText.ts'
import { matchesPayload } from './matchesPayload.ts'

/** Vitest matcher: assert `data-state-text` signal id matches expected. */
export function toHaveText(
  this: any,
  received: Element,
  expected: unknown,
): { pass: boolean; message: () => string } {
  const actual = getSetText(received)
  if (actual === null) {
    return {
      pass: false,
      message: () => `expected element to have data-state-text, but the attribute was not present`,
    }
  }
  const pass = matchesPayload(actual, expected)
  return {
    pass,
    message: () =>
      this.isNot
        ? `expected NOT to have text binding ${this.utils.printExpected(expected)}\nReceived: ${this.utils.printReceived(actual)}`
        : `expected text binding to match ${this.utils.printExpected(expected)}\nReceived: ${this.utils.printReceived(actual)}`,
  }
}
