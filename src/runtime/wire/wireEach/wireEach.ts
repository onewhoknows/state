// src/runtime/wire/wireEach/wireEach.ts

import { diff } from './diff.ts'
import { wireTree } from '../wireTree.ts'
import { lookup } from '../../registry.ts'
import type { Signal } from '../../../types.ts'
import { collectEachItems } from './collectEachItems.ts'
import { wireEachFromArray } from './wireEachFromArray.ts'
import { subscribeSkipFirst } from './subscribeSkipFirst.ts'
import { primeEachStateFromList } from './primeEachStateFromList.ts'
import { findTemplateInChildren } from './findTemplateInChildren.ts'
import { setEachState, getEachState, type EachState, type EachRecord } from '../../eachState.ts'

const KEY_ATTR = 'data-state-key'
const EACH_ATTR = 'data-state-each'

export function wireEach(wrapper: Element): void {
  const listId = wrapper.getAttribute(EACH_ATTR)
  const keyField = wrapper.getAttribute(KEY_ATTR)
  if (!listId || !keyField) return

  const listSignal = lookup(listId)
  if (!listSignal) return

  if (listSignal.__kind === 'array') {
    wireEachFromArray(wrapper, listSignal, listId, keyField)
    return
  }

  if (listSignal.__kind !== 'signal') return

  const prev = getEachState(wrapper)
  prev?.cleanup?.()

  const template = findTemplateInChildren(wrapper)
  const feEachItems = collectEachItems(wrapper)

  // Build records BEFORE wireTree — registerEachBinding looks up
  // `state.records.get(keyValue)` and pushes into `.bindings`. Records
  // must exist for every key by the time any wiring runs.
  const records = new Map<string, EachRecord>()
  for (const [keyValue, elements] of feEachItems) {
    records.set(keyValue, { item: undefined, index: -1, elements, bindings: [] })
  }

  const state: EachState = {
    listId,
    keyField,
    template,
    records,
  }
  setEachState(wrapper, state)

  for (const elements of feEachItems.values()) {
    for (const el of elements) {
      wireTree(el)
    }
  }

  const initialList = (listSignal as Signal<unknown[]>).get() as Array<Record<string, unknown>>
  primeEachStateFromList(state, initialList)

  const diffFn = () => diff(wrapper, state)

  const ssrMatchesList = feEachItems.size === initialList.length

  state.cleanup = ssrMatchesList
    ? subscribeSkipFirst(listSignal as Signal<unknown[]>, diffFn)
    : (listSignal as Signal<unknown[]>).subscribe(diffFn)
}
