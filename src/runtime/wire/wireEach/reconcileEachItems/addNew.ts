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

    // Defensive: stub record should exist (created by scanAndUpdate), but
    // if it's missing (invariant violation, test setup error), skip silently
    // rather than crash mid-DOM-work. Record check FIRST — before we clone
    // or insert anything.
    const record = state.records.get(keyValue)
    if (!record) continue

    const template = state.template
    const elements = cloneTemplateEachItem(template, keyValue)
    if (elements.length === 0) continue

    for (const el of elements) {
      wrapper.insertBefore(el, template)
    }

    // wireTree → registerEachBinding → record.bindings.push(...)
    // Must run BEFORE we apply bindings — they're populated during wiring.
    for (const el of elements) wireTree(el)

    record.elements = elements

    for (const binding of record.bindings) {
      binding.apply(item[binding.field])
    }
  }
}
