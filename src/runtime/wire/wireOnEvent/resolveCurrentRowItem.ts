// src/runtime/wire/wireOnEvent/resolveCurrentRowItem.ts
//
// Given a DOM event, walk up to the enclosing `each` row (via closest
// [data-each-row]) and find the current item in the list signal. Used by
// onEvent with `row: true` — resolves the item at click time to avoid
// stale snapshots.
//
// Returns undefined if any link in the chain is missing (no row element,
// no key, no wrapper, no EachState, no list signal, item not found).

import { lookup } from '../../registry.ts'
import { getEachState } from '../../eachState.ts'

export function resolveCurrentRowItem(e: Event): unknown {
  const currentTarget = e.currentTarget as Element | null
  if (!currentTarget) return undefined

  const rowEl = currentTarget.closest('[data-each-row]')
  if (!rowEl) return undefined

  const rowKey = rowEl.getAttribute('data-each-row')
  if (!rowKey) return undefined

  const wrapper = currentTarget.closest('[data-state-each]')
  if (!wrapper) return undefined

  const state = getEachState(wrapper)
  if (!state) return undefined

  // O(1) path — populated by wireEach's setup and updated on each diff
  if (state.itemsByKey && state.itemsByKey.size > 0) {
    return state.itemsByKey.get(rowKey)
  }

  // Fallback O(n) — for states where itemsByKey was never populated
  // (test mocks that construct EachState directly, older state objects)
  const listSignal = lookup(state.listId)
  if (!listSignal || listSignal.__kind !== 'signal') return undefined
  const list = listSignal.get() as Array<Record<string, unknown>>
  return list.find((item) => String(item[state.keyField]) === rowKey)
}

