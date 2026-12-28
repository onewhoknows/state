// src/runtime/wire/wireEach/addOneEachItem.ts

import { wireTree } from '../wireTree.ts'
import type { EachState, EachRecord } from '../../eachState.ts'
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
    ? state.records.get(existingKey)?.elements[0] ?? template
    : template

  for (const el of elements) {
    wrapper.insertBefore(el, referenceEl)
  }

  order.splice(index, 0, keyValue)

  // Record created with `index: -1` — handleArrayDelta shifts existing
  // records (skipping this one since -1 < delta.index) and sets the
  // final index below.
  const record: EachRecord = { item, index: -1, elements, bindings: [] }
  state.records.set(keyValue, record)

  // wireTree → registerEachBinding → record.bindings.push(...)
  // Must run BEFORE we apply bindings — they're populated during wiring.
  for (const el of elements) wireTree(el)

  // Apply newly-registered bindings for their initial values.
  for (const binding of record.bindings) {
    binding.apply((item as Record<string, unknown>)[binding.field])
  }
}
