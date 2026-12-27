// src/runtime/wire/getAnEachItem.ts
//
// Shared child resolver for wireOnEvent / wireOnMount / wireOnChange.
// Given an element inside an `each` child, resolves the current child item via:
//   1. closest('[data-each-item]') → childKey
//   2. closest('[data-state-each]') → EachState
//   3. O(1) lookup via itemsByKey (fallback to O(n) list scan)
//
// Returns undefined if any link is missing.

import { lookup } from '../registry.ts'
import { getEachState } from '../eachState.ts'

export function getAnEachItem(el: Element): unknown {
  const childEl = el.closest('[data-each-item]')
  if (!childEl) return undefined

  const childKey = childEl.getAttribute('data-each-item')
  if (!childKey) return undefined

  const wrapper = el.closest('[data-state-each]')
  if (!wrapper) return undefined

  const state = getEachState(wrapper)
  if (!state) return undefined

  if (state.itemsByKey && state.itemsByKey.size > 0) {
    return state.itemsByKey.get(childKey)
  }

  const listSignal = lookup(state.listId)
  if (!listSignal || listSignal.__kind !== 'signal') return undefined

  const list = listSignal.get() as Array<Record<string, unknown>>
  return list.find((item) => String(item[state.keyField]) === childKey)
}
