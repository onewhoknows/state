// src/runtime/wire/getAnEachItem.ts
//
// Shared child resolver for wireOnEvent / wireOnMount / wireOnChange.
// Given an element inside an `each` child, resolves the current child item
// and wraps it in an EachItemAccessor via `makeEachItem`.
//
// Lookup strategy (in order):
//   1. O(1) fast path — itemsByKey + indexByKey both populated and contain
//      childKey. Two Map lookups + one makeEachItem, no list scan, no lookup.
//   2. O(1) fast-exit — itemsByKey populated, key absent → item removed.
//      Returns undefined without touching the registry.
//   3. O(n) fallback — maps empty/unpopulated (older wireEach, hydration in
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

  // ─── Fast path: parallel maps populated by wireEach ─────────────────
  const itemsMap = state.itemsByKey
  const indexMap = state.indexByKey
  if (itemsMap !== undefined && itemsMap.size > 0) {
    const item = itemsMap.get(childKey)
    if (item === undefined) {
      // Fast-exit: key not in map → item gone. No registry lookup.
      return undefined
    }
    const index = indexMap?.get(childKey)
    if (index !== undefined) {
      const rawKey = (item as Record<string, unknown>)[state.keyField]
      const keyValue: string | number =
        typeof rawKey === 'string' || typeof rawKey === 'number' ? rawKey : childKey
      return makeEachItem(keyValue, item, index)
    }
    // Item present but indexMap missing / no entry — defensive fallthrough.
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
