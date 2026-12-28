import type { StateNode } from '../../types.ts'
import { getModel } from '../getModel.ts'
import { matchesPayload } from './matchesPayload.ts'

/** Vitest matcher: assert `data-state-model` signal id matches expected. */
export function toHaveModel(
  this: any,
  received: StateNode,
  expected: unknown,
): { pass: boolean; message: () => string } {
  const actual = getModel(received)
  if (actual === null) {
    return {
      pass: false,
      message: () => `expected element to have data-state-model, but the attribute was not present`,
    }
  }
  const pass = matchesPayload(actual, expected)
  return {
    pass,
    message: () =>
      this.isNot
        ? `expected NOT to have model binding ${this.utils.printExpected(expected)}\nReceived: ${this.utils.printReceived(actual)}`
        : `expected model binding to match ${this.utils.printExpected(expected)}\nReceived: ${this.utils.printReceived(actual)}`,
  }
}
