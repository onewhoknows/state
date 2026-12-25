// src/runtime/wire/resolveRowFromElement.ts
//
// Shared row resolver for wireOnEvent / wireOnMount / wireOnChange.
// Given an element inside an `each` row, resolves the current row item via:
//   1. closest('[data-each-item]') → rowKey
//   2. closest('[data-state-each]') → EachState
//   3. O(1) lookup via itemsByKey (fallback to O(n) list scan)
//
// Returns undefined if any link is missing.

import { lookup } from '../registry.ts'
import { getEachState } from '../eachState.ts'

export function resolveRowFromElement(el: Element): unknown {
  const rowEl = el.closest('[data-each-item]')
  if (!rowEl) return undefined
  const rowKey = rowEl.getAttribute('data-each-item')
  if (!rowKey) return undefined
  const wrapper = el.closest('[data-state-each]')
  if (!wrapper) return undefined
  const state = getEachState(wrapper)
  if (!state) return undefined

  if (state.itemsByKey && state.itemsByKey.size > 0) {
    return state.itemsByKey.get(rowKey)
  }

  const listSignal = lookup(state.listId)
  if (!listSignal || listSignal.__kind !== 'signal') return undefined
  const list = listSignal.get() as Array<Record<string, unknown>>
  return list.find((item) => String(item[state.keyField]) === rowKey)
}
