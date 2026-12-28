// src/runtime/wire/getAnEachItem.ts
//
// Shared child resolver for wireOnEvent / wireOnMount / wireOnChange.
// Given an element inside an `each` child, resolves the current child item
// and wraps it in an EachItemAccessor via `makeEachItem`.
//
// Lookup strategy (in order):
//   1. O(1) fast path — records populated and contain childKey with a
//      primed item. One Map.get + one makeEachItem, no list scan, no lookup.
//   2. O(1) fast-exit — records populated, key absent → item removed.
//      Returns undefined without touching the registry.
//   3. O(n) fallback — records empty/unprimed (older wireEach, hydration in
//      progress, partial test setup). Look up list signal + findIndex.
//
// Handles Signal<T[]> and ArraySignal<T>. Returns undefined if any link is
// missing (no ancestor, item gone, list unregistered).

import { lookup } from '../registry.ts'
import { getEachState } from '../eachState.ts'
import { makeEachItem } from '../../makeEachItem/makeEachItem.ts'

export function getAnEachItem(el: Element): unknown {
  const childEl = el.closest('[data-each-item]')
  if (!childEl) return undefined

  const childKey = childEl.getAttribute('data-each-item')
  if (!childKey) return undefined

  const wrapper = el.closest('[data-state-each]')
  if (!wrapper) return undefined

  const state = getEachState(wrapper)
  if (!state) return undefined

  // ─── Fast path: records populated ────────────────────────────────────
  if (state.records.size > 0) {
    const record = state.records.get(childKey)
    if (!record) {
      // Fast-exit: key absent from records → item removed. No lookup.
      return undefined
    }
    if (record.item !== undefined) {
      // Primed — record has both item and index.
      const rawKey = (record.item as Record<string, unknown>)[state.keyField]
      const keyValue: string | number =
        typeof rawKey === 'string' || typeof rawKey === 'number' ? rawKey : childKey
      return makeEachItem(keyValue, record.item, record.index)
    }
    // Record exists but item is undefined (not primed) — fall through to scan
  }

  // ─── Fallback: scan the list (O(n)) ─────────────────────────────────
  const listSignal = lookup(state.listId)
  if (!listSignal) return undefined
  if (listSignal.__kind !== 'signal' && listSignal.__kind !== 'array') return undefined

  const list = listSignal.get() as readonly Record<string, unknown>[]
  const index = list.findIndex((it) => String(it[state.keyField]) === childKey)
  if (index === -1) return undefined

  const item = list[index]!
  const rawKey = item[state.keyField]
  const keyValue: string | number =
    typeof rawKey === 'string' || typeof rawKey === 'number' ? rawKey : childKey

  return makeEachItem(keyValue, item, index)
}
