// src/runtime/wire/wireEach/moveOneEachItem.ts
//
// Reorder one item from `from` to `to`. Updates childrenOrder + DOM.
//
// indexByKey maintenance — shift only the affected range:
//   - forward (from < to): entries in (from, to] shift down by 1
//   - backward (from > to): entries in [to, from) shift up by 1
//   - no-op (from === to): no change
// The moved key itself is set to `to` after the shift.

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

  const elements = state.children.get(keyValue)
  if (!elements) return

  order.splice(from, 1)
  order.splice(to, 0, keyValue)

  const referenceKey = order[to + 1]
  const referenceEl = referenceKey
    ? state.children.get(referenceKey)?.[0] ?? state.template
    : state.template

  for (const el of elements) {
    wrapper.insertBefore(el, referenceEl ?? null)
  }

  // Maintain indexByKey — only the range between from and to shifts.
  const indexByKey = state.indexByKey
  if (indexByKey && from !== to) {
    if (from < to) {
      for (const [k, v] of indexByKey) {
        if (v > from && v <= to) indexByKey.set(k, v - 1)
      }
    } else {
      for (const [k, v] of indexByKey) {
        if (v >= to && v < from) indexByKey.set(k, v + 1)
      }
    }
    indexByKey.set(keyValue, to)
  }
}
