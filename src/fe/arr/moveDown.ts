// src/fe/arr/moveDown.ts
//
// Move an item toward the end of the list by `by` positions (default 1).
// Clamps at items.length - 1 — moving down more than available lands the
// item at the end.

import { move } from './move.ts'
import type { ArrState, MoveSubject } from '../../types.ts'


export function moveDown<T>(state: ArrState<T>): (subject: MoveSubject, by?: number) => void {
  const moveFn = move(state)

  return (subject: MoveSubject, by = 1): void => {
    const from = toIndex(subject)
    const to = Math.min(state.items.length - 1, from + by)
    moveFn(from, to)
  }
}

function toIndex(subject: MoveSubject): number {
  return typeof subject === 'number' ? subject : subject.__index
}
