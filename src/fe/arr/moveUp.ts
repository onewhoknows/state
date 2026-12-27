// src/fe/arr/moveUp.ts
//
// Move an item toward the start of the list by `by` positions (default 1).
// Clamps at index 0 — moving up more than available lands the item at the
// front rather than no-op'ing.
//
// Accepts either a raw index (number) or any object carrying `__index`
// (e.g. EachItemAccessor). The structural check means ArraySignal stays
// decoupled from EachItemAccessor — only the shape is expected.

import { move } from './move.ts'
import type { ArrState, MoveSubject } from '../../types.ts'


export function moveUp<T>(state: ArrState<T>): (subject: MoveSubject, by?: number) => void {
  const moveFn = move(state)

  return (subject: MoveSubject, by = 1): void => {
    const from = toIndex(subject)
    const to = Math.max(0, from - by)
    moveFn(from, to)
  }
}

function toIndex(subject: MoveSubject): number {
  return typeof subject === 'number' ? subject : subject.__index
}
