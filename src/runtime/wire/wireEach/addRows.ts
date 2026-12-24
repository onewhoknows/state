// src/runtime/wire/wireEach/addRows.ts

import type { EachState } from '../../eachState.ts'
import { wireTree } from '../wireTree.ts'
import { cloneTemplateRow } from './cloneTemplateRow.ts'

export function addRows(
  wrapper: Element,
  state: EachState,
  newList: Array<Record<string, unknown>>,
): void {
  for (const item of newList) {
    const keyValue = String(item[state.keyField])
    if (state.rows.has(keyValue)) continue
    if (!state.template) continue

    const template = state.template
    const elements = cloneTemplateRow(template, keyValue)
    if (elements.length === 0) continue

    for (const el of elements) {
      wrapper.insertBefore(el, template)
    }
    state.rows.set(keyValue, elements)

    for (const el of elements) wireTree(el)
  }
}
