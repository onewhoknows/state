// src/runtime/wire/wireEach/reconcileEachItems.ts
//
// Combined remove / add / update pass for each items.
//
// Single pass over newList: builds newKeys Set, applies updates for items
// whose reference changed (via Object.is), collects adds for items not
// present. One removal pass over existing items — skipped when no keys
// were removed (matched === feEachItems.size). One add pass over collected
// adds — skipped when no adds.
//
// Consolidated from removeEachItems + addEachItems + updateEachItems —
// 3 modules → 1. Pass count reduced from ~7 to ~2 for update-only diffs.

import { getEachState, type EachState } from '../../eachState.ts'
import { wireTree } from '../wireTree.ts'
import { cloneTemplateEachItem } from './cloneTemplateEachItem.ts'

export function reconcileEachItems(
  wrapper: Element,
  state: EachState,
  newList: Array<Record<string, unknown>>,
): void {
  const newKeys = new Set<string>()
  const toAdd: Array<Record<string, unknown>> = []
  let matched = 0

  // ─── PASS 1: single pass over newList ─────────────────────────────
  // Build newKeys Set + apply updates in place + collect adds
  for (const item of newList) {
    const keyValue = String(item[state.keyField])
    newKeys.add(keyValue)

    if (state.feEachItems.has(keyValue)) {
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

  // ─── PASS 2: removals ────────────────────────────────────────────
  if (matched < state.feEachItems.size) {
    for (const [keyValue, elements] of state.feEachItems) {
      if (newKeys.has(keyValue)) continue

      for (const el of elements) {
        // Leaf check — skip querySelectorAll on elements with no children.
        // Rows without child elements can't contain nested each wrappers,
        // so the query would return an empty NodeList at O(0)-ish cost but
        // still allocates two arrays (NodeList + Array.from copy) per row.
        // For a 1000-row removal, that's 2000 unnecessary allocations.
        if (el.childElementCount > 0) {
          for (const nested of Array.from(el.querySelectorAll('[data-state-each]'))) {
            const nestedState = getEachState(nested)
            if (nestedState?.cleanup) nestedState.cleanup()
          }
        }
        el.remove()
      }

      state.feEachItems.delete(keyValue)
      state.bindings.delete(keyValue)
      state.lastItems.delete(keyValue)
      state.itemsByKey?.delete(keyValue)
    }
  }

  // ─── PASS 3: adds — only when there are new items ────────────────
  for (const item of toAdd) {
    const keyValue = String(item[state.keyField])
    if (!state.template) continue

    const template = state.template
    const elements = cloneTemplateEachItem(template, keyValue)
    if (elements.length === 0) continue

    for (const el of elements) {
      wrapper.insertBefore(el, template)
    }
    state.feEachItems.set(keyValue, elements)

    for (const el of elements) wireTree(el)
    state.lastItems.set(keyValue, item)
    state.itemsByKey?.set(keyValue, item)

    // Apply bindings to newly wired elements — wireTree above registered them.
    // Without this, the new row's text/attrs render empty until the next
    // signal update (the old flow's updateEachItems covered newly-added items
    // via the lastItems === undefined → !Object.is path).
    const bindings = state.bindings.get(keyValue)
    if (bindings) {
      for (const binding of bindings) {
        binding.apply(item[binding.field])
      }
    }
  }
}
