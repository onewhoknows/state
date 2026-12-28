import type { StateNode } from '../../types.ts'
import { getOnEvent } from '../getOnEvent.ts'
import { matchesPayload } from './matchesPayload.ts'

/**
 * Vitest matcher: assert the element carries a `data-state-on-<eventName>`
 * attribute whose parsed payload matches `expected`.
 *
 * `expected` forms:
 *   - `string` — shorthand for `{ id: expected }` (matches any payload with
 *     that action id, ignoring beArgs/options/feEachItem)
 *   - partial payload object — every specified key must match
 *   - asymmetric matcher — `expect.objectContaining({ ... })` etc.
 */
export function toHaveOnEvent(
  this: any,
  received: StateNode,
  eventName: string,
  expected: unknown,
): { pass: boolean; message: () => string } {
  const actual = getOnEvent(received, eventName)
  if (actual === null) {
    return {
      pass: false,
      message: () => `expected element to have data-state-on-${eventName}, but the attribute was not present`,
    }
  }
  const normalized = typeof expected === 'string' ? { id: expected } : expected
  const pass = matchesPayload(actual, normalized)
  return {
    pass,
    message: () =>
      this.isNot
        ? `expected NOT to have onEvent('${eventName}') matching ${this.utils.printExpected(normalized)}\nReceived: ${this.utils.printReceived(actual)}`
        : `expected onEvent('${eventName}') to match ${this.utils.printExpected(normalized)}\nReceived: ${this.utils.printReceived(actual)}`,
  }
}
