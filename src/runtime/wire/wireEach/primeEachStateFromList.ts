// src/runtime/wire/wireEach/primeEachStateFromList.ts
//
// Populate state.lastItems and state.itemsByKey from the current list at
// wire time. Two reasons:
//
//   1. lastItems is used by updateEachItems as the Object.is baseline — if
//      it's empty at wire time, the first diff would treat every item as
//      "new" and re-apply bindings even though SSR already set the DOM.
//
//   2. itemsByKey is used by onEvent/wireOnMount/wireOnChange for O(1)
//      child resolution. Without priming it, the first click resolves via
//      O(n) list scan instead of the fast Map path.
//
// Called AFTER wiring existing children but BEFORE subscribing — bindings
// must be registered (via wireTree on each child) before updateEachItems
// runs.

import type { EachState } from '../../eachState.ts'

export function primeEachStateFromList(
  state: EachState,
  initialList: Array<Record<string, unknown>>,
): void {
  for (const item of initialList) {
    const keyValue = String(item[state.keyField])
    state.lastItems.set(keyValue, item)
    state.itemsByKey!.set(keyValue, item)
  }
}
