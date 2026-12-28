// src/runtime/wire/wireEach/primeEachStateFromList.ts
//
// Populate record.item and record.index from the current list at wire time,
// then fire every registered binding with the initial value.
//
// Two reasons for the populate step:
//   1. record.item is the Object.is baseline for the initial diff — if it
//      stays undefined, the reconcile pass treats every row as "new" and
//      re-applies bindings needlessly.
//   2. record.index is what `EachItemAccessor.__index` reads during O(1)
//      event-time resolution.
//
// The binding apply step is essential for the SSR path: `wireText` /
// `wireSetAttribute` / `wireModel` register each-field bindings during the
// wireTree pass, but unlike `signal.subscribe(fn)` (which fires the initial
// value), `registerEachBinding` only registers. Without applying here,
// each-field content stays empty on initial render.

import type { EachState } from '../../eachState.ts'

export function primeEachStateFromList(
  state: EachState,
  initialList: Array<Record<string, unknown>>,
): void {
  for (let i = 0; i < initialList.length; i++) {
    const item = initialList[i]!
    const keyValue = String(item[state.keyField])
    const record = state.records.get(keyValue)
    if (!record) continue
    record.item = item
    record.index = i

    // Apply bindings registered during wireTree — mirrors what
    // addOneEachItem does for delta-added rows.
    for (const binding of record.bindings) {
      binding.apply(item[binding.field])
    }
  }
}
