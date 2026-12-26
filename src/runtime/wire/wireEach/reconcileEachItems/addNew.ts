// src/runtime/wire/wireEach/reconcileEachItems/addNew.ts

import type { EachState } from '../../../eachState.ts'
import { wireTree } from '../../wireTree.ts'
import { cloneTemplateEachItem } from '../cloneTemplateEachItem.ts'

export function addNew(
  wrapper: Element,
  state: EachState,
  toAdd: Array<Record<string, unknown>>,
): void {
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
}
