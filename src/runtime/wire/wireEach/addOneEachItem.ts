// src/runtime/wire/wireEach/addOneEachItem.ts
//
// O(1) add at index. Extracts the keyValue, splices it into childrenOrder,
// inserts cloned template elements before the existing element at index,
// wires bindings, applies bindings for initial values.
//
// indexByKey maintenance:
//   - append at end (index === size): O(1) — one Map.set, no shift
//   - mid/start insert: O(n) — shift every entry at >= index up by 1
// Small constant factor; matches the cost of the DOM insert on the same call.

import { wireTree } from '../wireTree.ts'
import type { EachState } from '../../eachState.ts'
import { cloneTemplateEachItem } from './cloneTemplateEachItem.ts'

export function addOneEachItem(
  wrapper: Element,
  state: EachState,
  item: unknown,
  index: number,
  keyValue: string,
): void {
  const order = state.childrenOrder
  if (!order || !state.template) return

  const template = state.template
  const elements = cloneTemplateEachItem(template, keyValue)
  if (elements.length === 0) return

  const existingKey = order[index]
  const referenceEl = existingKey
    ? state.children.get(existingKey)?.[0] ?? template
    : template

  for (const el of elements) {
    wrapper.insertBefore(el, referenceEl)
  }

  order.splice(index, 0, keyValue)
  state.children.set(keyValue, elements)
  state.lastItems.set(keyValue, item)
  state.itemsByKey?.set(keyValue, item)

  // Maintain indexByKey: shift entries at >= index up by 1, then record the
  // new key. Append at end is O(1) — `index < indexByKey.size` is false,
  // so no iteration runs.
  const indexByKey = state.indexByKey
  if (indexByKey) {
    if (index < indexByKey.size) {
      for (const [k, v] of indexByKey) {
        if (v >= index) indexByKey.set(k, v + 1)
      }
    }
    indexByKey.set(keyValue, index)
  }

  for (const el of elements) wireTree(el)

  const bindings = state.bindings.get(keyValue)
  if (bindings) {
    for (const binding of bindings) {
      binding.apply((item as Record<string, unknown>)[binding.field])
    }
  }
}
