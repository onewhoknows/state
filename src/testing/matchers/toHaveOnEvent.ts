// src/testing/matchers/toHaveOnEvent.ts

import type { ActionRef, StateNode } from '../../types.ts'
import { getOnEvent } from '../getOnEvent.ts'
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

  // Normalize a top-level action to `{ id: action.__id }`.
  // Payload form works directly — matchesPayload handles nested ActionRefs.
  const normalized = isActionRef(expected) ? { id: expected.__id } : expected

  const pass = matchesPayload(actual, normalized)
  return {
    pass,
    message: () =>
      this.isNot
        ? `expected NOT to have onEvent('${eventName}') matching ${this.utils.printExpected(normalized)}\nReceived: ${this.utils.printReceived(actual)}`
        : `expected onEvent('${eventName}') to match ${this.utils.printExpected(normalized)}\nReceived: ${this.utils.printReceived(actual)}`,
  }
}
