// src/testing/matchers/toHaveOnChange.ts

import type { ActionRef, StateNode } from '../../types.ts'
import { getOnChange } from '../getOnChange.ts'
import { matchesPayload } from './matchesPayload.ts'

function isActionRef(v: unknown): v is ActionRef {
  return (
    v !== null &&
    (typeof v === 'object' || typeof v === 'function') &&
    '__kind' in v &&
    (v as { __kind: unknown }).__kind === 'action' &&
    '__id' in v &&
    typeof (v as { __id: unknown }).__id === 'string'
  )
}

/**
 * Vitest matcher: assert `data-state-on-change` payload matches expected.
 * Accepts an ActionRef directly (normalized to `{ id: action.__id }`) or a
 * payload object. Nested ActionRefs are handled by `matchesPayload`.
 */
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

  const normalized = isActionRef(expected) ? { id: expected.__id } : expected
  const pass = matchesPayload(actual, normalized)
  return {
    pass,
    message: () =>
      this.isNot
        ? `expected NOT to have onChange matching ${this.utils.printExpected(normalized)}\nReceived: ${this.utils.printReceived(actual)}`
        : `expected onChange to match ${this.utils.printExpected(normalized)}\nReceived: ${this.utils.printReceived(actual)}`,
  }
}
