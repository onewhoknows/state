// src/runtime/wire/wireEach/reconcileEachItems/scanAndUpdate.ts

import type { EachState } from '../../../eachState.ts'

export function scanAndUpdate(
  state: EachState,
  newList: Array<Record<string, unknown>>,
): {
  newKeys: Set<string>
  toAdd: Array<Record<string, unknown>>
  matched: number
} {
  const newKeys = new Set<string>()
  const toAdd: Array<Record<string, unknown>> = []
  let matched = 0

  for (const item of newList) {
    const keyValue = String(item[state.keyField])
    newKeys.add(keyValue)

    if (state.feEachItems.has(keyValue)) {
      matched++
      const oldItem = state.lastItems.get(keyValue)
      if (Object.is(oldItem, item)) continue

      const bindings = state.bindings.get(keyValue)
      if (bindings) {
        for (const binding of bindings) {
          binding.apply(item[binding.field])
        }
      }
      state.lastItems.set(keyValue, item)
      state.itemsByKey?.set(keyValue, item)
    } else {
      toAdd.push(item)
    }
  }

  return { newKeys, toAdd, matched }
}
