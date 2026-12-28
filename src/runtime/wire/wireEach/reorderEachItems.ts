// src/runtime/wire/wireEach/reorderEachItems.ts
//
// Reorder DOM children to match the new list order. Backward walk — for
// each expected element (from last to first), verify it's directly before
// its expected follower (or the template for the last element). Only call
// insertBefore when the position is wrong.
//
// This is the "skip no-op diffs" optimization: when the order hasn't changed
// (typical for model input keystrokes, single-item updates, etc.) all
// `nextElementSibling` checks pass and zero DOM mutations fire.

import type { EachState } from '../../eachState.ts'

export function reorderEachItems(
  wrapper: Element,
  state: EachState,
  newList: Array<Record<string, unknown>>,
): void {
  if (!state.template) return
  const template = state.template

  // Flatten the expected DOM element order (fragment children produce
  // multiple elements per item; stub records with empty elements
  // contribute nothing).
  const expected: Element[] = []
  for (const item of newList) {
    const keyValue = String(item[state.keyField])
    const record = state.records.get(keyValue)
    if (!record || record.elements.length === 0) continue
    expected.push(...record.elements)
  }

  // Walk backwards — each element should be directly before the next
  // expected element, or the template for the last. Backward direction is
  // important: placing element i requires its successor to already be in
  // position, which the backward walk guarantees.
  for (let i = expected.length - 1; i >= 0; i--) {
    const el = expected[i]!
    const expectedNext = i === expected.length - 1 ? template : expected[i + 1]!
    if (el.nextElementSibling !== expectedNext) {
      wrapper.insertBefore(el, expectedNext)
    }
  }
}
