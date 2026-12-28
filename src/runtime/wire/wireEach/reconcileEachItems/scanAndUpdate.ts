// src/runtime/wire/wireEach/reconcileEachItems/scanAndUpdate.ts

import type { EachState } from '../../../eachState.ts'

export function scanAndUpdate(
  state: EachState,
  newList: Array<Record<string, unknown>>,
): {
  newKeys: Set<string>
  toAdd: Array<Record<string, unknown>>
} {
  const newKeys = new Set<string>()
  const toAdd: Array<Record<string, unknown>> = []

  for (let i = 0; i < newList.length; i++) {
    const item = newList[i]!
    const keyValue = String(item[state.keyField])
    newKeys.add(keyValue)

    const record = state.records.get(keyValue)
    if (record) {
      record.index = i
      if (Object.is(record.item, item)) continue
      for (const binding of record.bindings) {
        binding.apply(item[binding.field])
      }
      record.item = item
    } else {
      state.records.set(keyValue, {
        item,
        index: i,
        elements: [],
        bindings: [],
      })
      toAdd.push(item)
    }
  }

  return { newKeys, toAdd }
}
