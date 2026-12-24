// src/runtime/wire/wireEach/reorderRows.ts

import type { EachState } from '../../eachState.ts'

export function reorderRows(
  wrapper: Element,
  state: EachState,
  newList: Array<Record<string, unknown>>,
): void {
  if (!state.template) return

  for (const item of newList) {
    const keyValue = String(item[state.keyField])
    const elements = state.rows.get(keyValue)
    if (!elements) continue
    for (const el of elements) {
      wrapper.insertBefore(el, state.template)
    }
  }
}
