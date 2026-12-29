// state/src/testing/matchers/toHaveAttribute.ts

import { getSetAttribute } from '../getSetAttribute.ts'
import { matchesPayload } from './matchesPayload.ts'

/** Vitest matcher: assert `data-state-attribute` payload matches expected. */
export function toHaveAttribute(
  this: any,
  received: Element,
  expected: unknown,
): { pass: boolean; message: () => string } {
  const actual = getSetAttribute(received)
  if (actual === null) {
    return {
      pass: false,
      message: () => `expected element to have data-state-attribute, but the attribute was not present`,
    }
  }
  const pass = matchesPayload(actual, expected)
  return {
    pass,
    message: () =>
      this.isNot
        ? `expected NOT to have attribute binding matching ${this.utils.printExpected(expected)}\nReceived: ${this.utils.printReceived(actual)}`
        : `expected attribute binding to match ${this.utils.printExpected(expected)}\nReceived: ${this.utils.printReceived(actual)}`,
  }
}
