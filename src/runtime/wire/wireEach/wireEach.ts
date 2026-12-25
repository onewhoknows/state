// src/runtime/wire/wireEach/wireEach.ts

import { lookup } from '../../registry.ts'
import { wireTree } from '../wireTree.ts'
import { setEachState, type EachState } from '../../eachState.ts'
import { diff } from './diff.ts'
import type { Signal } from '../../../types.ts'

const EACH_ATTR = 'data-state-each'
const KEY_ATTR = 'data-state-key'
const ROW_ATTR = 'data-each-item'
const TEMPLATE_ATTR = 'data-each-template'

export function wireEach(wrapper: Element): void {
  const listId = wrapper.getAttribute(EACH_ATTR)
  const keyField = wrapper.getAttribute(KEY_ATTR)
  if (!listId || !keyField) return

  const listSignal = lookup(listId)
  if (!listSignal || listSignal.__kind !== 'signal') return

  let template: HTMLTemplateElement | null = null
  for (const child of Array.from(wrapper.children)) {
    if (child.tagName === 'TEMPLATE' && child.hasAttribute(TEMPLATE_ATTR)) {
      template = child as HTMLTemplateElement
      break
    }
  }

  const rows = new Map<string, Element[]>()
  for (const child of Array.from(wrapper.children)) {
    const keyValue = child.getAttribute(ROW_ATTR)
    if (!keyValue) continue
    if (keyValue === '__KEY__') continue
    let arr = rows.get(keyValue)
    if (!arr) {
      arr = []
      rows.set(keyValue, arr)
    }
    arr.push(child)
  }

  const state: EachState = {
    listId,
    keyField,
    template,
    feEachItems: rows,
    bindings: new Map(),
    lastItems: new Map(),
    itemsByKey: new Map(),
  }
  setEachState(wrapper, state)

  // Wire existing rows — bindings register with each state.
  // Must run BEFORE subscribe: subscribe fires the initial diff synchronously
  // and updateEachItems applies bindings. If bindings weren't registered first,
  // they'd never apply — and lastItems would be populated, so subsequent
  // identical-value diffs would skip them too.
  for (const elements of rows.values()) {
    for (const rowEl of elements) wireTree(rowEl)
  }

  // Subscribe — diff on change. signal.subscribe fires immediately (initial
  // diff against current list state — catches hydration mismatches and
  // populates lastItems + itemsByKey via updateEachItems).
  state.cleanup = (listSignal as Signal<unknown[]>).subscribe(() => {
    diff(wrapper, state)
  })
}
