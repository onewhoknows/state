// src/runtime/wire/wireEach/addEachItems.ts

import type { EachState } from '../../eachState.ts'
import { wireTree } from '../wireTree.ts'
import { cloneTemplateEachItem } from './cloneTemplateEachItem.ts'

export function addEachItems(
  wrapper: Element,
  state: EachState,
  newList: Array<Record<string, unknown>>,
): void {
  for (const item of newList) {
    const keyValue = String(item[state.keyField])
    if (state.feEachItems.has(keyValue)) continue
    if (!state.template) continue

    const template = state.template
    const elements = cloneTemplateEachItem(template, keyValue)
    if (elements.length === 0) continue

    for (const el of elements) {
      wrapper.insertBefore(el, template)
    }
    state.feEachItems.set(keyValue, elements)

    for (const el of elements) wireTree(el)
  }
}
