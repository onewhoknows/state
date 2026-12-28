import type { StateNode } from '../../types.ts'
import { getSetHtml } from '../getSetHtml.ts'
import { matchesPayload } from './matchesPayload.ts'

/** Vitest matcher: assert `data-state-html` signal id matches expected. */
export function toHaveHtml(
  this: any,
  received: StateNode,
  expected: unknown,
): { pass: boolean; message: () => string } {
  const actual = getSetHtml(received)
  if (actual === null) {
    return {
      pass: false,
      message: () => `expected element to have data-state-html, but the attribute was not present`,
    }
  }
  const pass = matchesPayload(actual, expected)
  return {
    pass,
    message: () =>
      this.isNot
        ? `expected NOT to have html binding ${this.utils.printExpected(expected)}\nReceived: ${this.utils.printReceived(actual)}`
        : `expected html binding to match ${this.utils.printExpected(expected)}\nReceived: ${this.utils.printReceived(actual)}`,
  }
}
