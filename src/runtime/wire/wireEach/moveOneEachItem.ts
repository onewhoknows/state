// src/runtime/wire/wireEach/moveOneEachItem.ts

import type { EachState } from '../../eachState.ts'

export function moveOneEachItem(
  wrapper: Element,
  state: EachState,
  from: number,
  to: number,
  keyValue: string,
): void {
  const order = state.feEachItemOrder
  if (!order) return

  const elements = state.feEachItems.get(keyValue)
  if (!elements) return

  // Update order — splice out then in at target
  order.splice(from, 1)
  order.splice(to, 0, keyValue)

  // Update DOM — insert before element at target+1 (or template if at end)
  const referenceKey = order[to + 1]
  const referenceEl = referenceKey
    ? state.feEachItems.get(referenceKey)?.[0] ?? state.template
    : state.template

  for (const el of elements) {
    wrapper.insertBefore(el, referenceEl ?? null)
  }
}
