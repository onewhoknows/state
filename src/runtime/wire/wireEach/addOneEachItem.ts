// src/runtime/wire/wireEach/addOneEachItem.ts
//
// O(1) add at index. Extracts the keyValue, splices it into feEachItemOrder,
// inserts cloned template elements before the existing element at index,
// wires bindings, applies bindings for initial values.

import { wireTree } from '../wireTree.ts'
import { getEachState, type EachState } from '../../eachState.ts'
import { cloneTemplateEachItem } from './cloneTemplateEachItem.ts'

export function addOneEachItem(
  wrapper: Element,
  state: EachState,
  item: unknown,
  index: number,
  keyValue: string,
): void {
  const order = state.feEachItemOrder
  if (!order || !state.template) return

  const template = state.template
  const elements = cloneTemplateEachItem(template, keyValue)
  if (elements.length === 0) return

  // Insert into DOM before the existing element at this index, or before
  // the template if we're appending at the end.
  const existingKey = order[index]
  const referenceEl = existingKey
    ? state.feEachItems.get(existingKey)?.[0] ?? template
    : template

  for (const el of elements) {
    wrapper.insertBefore(el, referenceEl)
  }

  // Update order + maps
  order.splice(index, 0, keyValue)
  state.feEachItems.set(keyValue, elements)
  state.lastItems.set(keyValue, item)
  state.itemsByKey?.set(keyValue, item)

  // Wire bindings
  for (const el of elements) wireTree(el)

  // Apply bindings for initial values
  const bindings = state.bindings.get(keyValue)
  if (bindings) {
    for (const binding of bindings) {
      binding.apply((item as Record<string, unknown>)[binding.field])
    }
  }
}
