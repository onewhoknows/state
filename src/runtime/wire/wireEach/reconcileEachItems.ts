// src/runtime/wire/wireEach/reconcileEachItems.ts
//
// Combined remove / add / update pass for each items.
//
// Returns `{ orderChanged }` — true when the DOM order needs adjustment
// (reorderEachItems should run), false when the DOM order already matches
// newList (skip reorder).
//
// Order detection: after all passes, the `state.feEachItems` Map reflects
// the current DOM order (existing items keep Map positions; adds append at
// end matching the insertBefore-template position). Compare the Map's key
// order against newList's key order:
//   - Equal → no reorder needed (update-only diffs, push-at-end, remove
//     without disturbing order)
//   - Different → reorder needed (move, add-at-middle, etc.)

import { getEachState, type EachState } from '../../eachState.ts'
import { wireTree } from '../wireTree.ts'
import { cloneTemplateEachItem } from './cloneTemplateEachItem.ts'

export function reconcileEachItems(
  wrapper: Element,
  state: EachState,
  newList: Array<Record<string, unknown>>,
): { orderChanged: boolean } {
  const newKeys = new Set<string>()
  const toAdd: Array<Record<string, unknown>> = []
  let matched = 0

  // ─── PASS 1: single pass over newList ─────────────────────────────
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

  // ─── PASS 3: adds ────────────────────────────────────────────────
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

    const bindings = state.bindings.get(keyValue)
    if (bindings) {
      for (const binding of bindings) {
        binding.apply(item[binding.field])
      }
    }
  }

  // ─── ORDER CHECK ─────────────────────────────────────────────────
  // Compare the current Map key order (= DOM order after adds/removes)
  // against the target newList order. If they match, reorder is a no-op.
  const newOrder: string[] = []
  for (const item of newList) {
    newOrder.push(String(item[state.keyField]))
  }
  const currentOrder = Array.from(state.feEachItems.keys())

  let orderChanged = currentOrder.length !== newOrder.length
  if (!orderChanged) {
    for (let i = 0; i < currentOrder.length; i++) {
      if (currentOrder[i] !== newOrder[i]) {
        orderChanged = true
        break
      }
    }
  }

  return { orderChanged }
}
