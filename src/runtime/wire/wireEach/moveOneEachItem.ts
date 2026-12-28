// src/runtime/wire/wireEach/moveOneEachItem.ts
//
// Reorder one item from `from` to `to`. Updates childrenOrder + DOM only.
//
// index bookkeeping is owned exclusively by handleArrayDelta — this
// handler does NOT touch record.index. (Pre-consolidation, this file AND
// handleArrayDelta both shifted indexByKey, producing a double-shift bug
// on every reorder. Fixed by removing the shift here.)

import type { EachState } from '../../eachState.ts'

export function moveOneEachItem(
  wrapper: Element,
  state: EachState,
  from: number,
  to: number,
  keyValue: string,
): void {
  const order = state.childrenOrder
  if (!order) return

  const record = state.records.get(keyValue)
  if (!record) return

  order.splice(from, 1)
  order.splice(to, 0, keyValue)

  const referenceKey = order[to + 1]
  const referenceEl = referenceKey
    ? state.records.get(referenceKey)?.elements[0] ?? state.template
    : state.template

  for (const el of record.elements) {
    wrapper.insertBefore(el, referenceEl ?? null)
  }
}
