// src/testing/matchers/toHaveOnMount.ts

import type { ActionRef, StateNode } from '../../types.ts'
import { getOnMount } from '../getOnMount.ts'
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
 * Vitest matcher: assert `data-state-on-mount` payload matches expected.
 * Accepts an ActionRef directly (normalized to `{ id: action.__id }`) or a
 * payload object. Nested ActionRefs are handled by `matchesPayload`.
 */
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

  const normalized = isActionRef(expected) ? { id: expected.__id } : expected
  const pass = matchesPayload(actual, normalized)
  return {
    pass,
    message: () =>
      this.isNot
        ? `expected NOT to have onMount matching ${this.utils.printExpected(normalized)}\nReceived: ${this.utils.printReceived(actual)}`
        : `expected onMount to match ${this.utils.printExpected(normalized)}\nReceived: ${this.utils.printReceived(actual)}`,
  }
}
