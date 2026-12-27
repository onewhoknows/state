// src/runtime/wire/wireEach/primeEachStateFromList.ts

import type { EachState } from '../../eachState.ts'

export function primeEachStateFromList(
  state: EachState,
  initialList: Array<Record<string, unknown>>,
): void {
  for (let i = 0; i < initialList.length; i++) {
    const item = initialList[i]!
    const keyValue = String(item[state.keyField])
    state.lastItems.set(keyValue, item)
    state.itemsByKey!.set(keyValue, item)
    state.indexByKey!.set(keyValue, i)
  }
}
