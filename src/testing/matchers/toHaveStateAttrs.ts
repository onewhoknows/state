// src/testing/matchers/toHaveStateAttrs.ts

import type { StateNode } from '../../types.ts'
import { getStateAttrs } from '../getStateAttrs.ts'
import { matchesPayload } from './matchesPayload.ts'

/**
 * Vitest matcher: assert the node carries state attributes matching the
 * expected partial map. Every key in `expected` must be present in actual
 * AND its value must match (via `matchesPayload` — supports asymmetric
 * matchers and empty-object wildcards). Extra actual attrs are ignored.
 *
 * Key-presence is enforced explicitly — a missing key fails even when the
 * expected value is `{}` (which `matchesPayload` normally treats as a
 * wildcard). This enables negative assertions:
 *
 *     expect(el).not.toHaveStateAttrs({ 'data-state-on-blur': {} })
 *
 * For exact shape (assert NO extra state attrs), use:
 *
 *     expect(getStateAttrs(el)).toEqual(exactExpected)
 */
export function toHaveStateAttrs(
  this: any,
  received: StateNode,
  expected: unknown,
): { pass: boolean; message: () => string } {
  const actual = getStateAttrs(received)

  // Explicit presence check — absent key fails regardless of expected value.
  // Skipped for asymmetric matchers (they handle their own presence semantics).
  if (
    expected &&
    typeof expected === 'object' &&
    !Array.isArray(expected) &&
    !('asymmetricMatch' in expected)
  ) {
    for (const key of Object.keys(expected)) {
      if (!(key in actual)) {
        return {
          pass: false,
          message: () =>
            `expected element to have state attribute "${key}"\n` +
            `Received state attrs: ${this.utils.printReceived(actual)}`,
        }
      }
    }
  }

  const pass = matchesPayload(actual, expected)
  return {
    pass,
    message: () =>
      this.isNot
        ? `expected NOT to have state attrs matching ${this.utils.printExpected(expected)}\n` +
        `Received: ${this.utils.printReceived(actual)}`
        : `expected state attrs to match ${this.utils.printExpected(expected)}\n` +
        `Received: ${this.utils.printReceived(actual)}`,
  }
}
