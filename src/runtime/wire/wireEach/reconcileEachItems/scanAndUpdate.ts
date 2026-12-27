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

  // Rebuild indexByKey in one pass — every key in newList maps to its
  // current list position. O(n), zero allocations beyond clear().
  // This is the source of truth for getAnEachItem's O(1) __index
  // resolution: the fast path does a single Map.get, no findIndex scan.
  //
  // Rebuild-before-return is safe: indexByKey reflects the *list* shape,
  // not the DOM shape. Any item later added by addNew was already in
  // newList at some index; any item removed by removeOrphans is not in
  // newKeys so was never added here. Both maps stay coherent after
  // reconcileEachItems returns.
  if (!state.indexByKey) state.indexByKey = new Map()
  else state.indexByKey.clear()

  for (let i = 0; i < newList.length; i++) {
    const item = newList[i]!
    const keyValue = String(item[state.keyField])
    newKeys.add(keyValue)
    state.indexByKey.set(keyValue, i)

    if (state.children.has(keyValue)) {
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
