// src/runtime/wire/wireEach/wireEachFromArray.ts

import { wireTree } from '../wireTree.ts'
import { setEachState, getEachState, type EachState, type EachRecord } from '../../eachState.ts'
import { findTemplateInChildren } from './findTemplateInChildren.ts'
import { collectEachItems } from './collectEachItems.ts'
import { primeEachStateFromList } from './primeEachStateFromList.ts'
import { handleArrayDelta } from './handleArrayDelta.ts'
import type { ArraySignal } from '../../../types.ts'
import { reconcileEachItems } from './reconcileEachItems/reconcileEachItems.ts'

export function wireEachFromArray(
  wrapper: Element,
  listSignal: ArraySignal<unknown>,
  listId: string,
  keyField: string,
): void {
  const prev = getEachState(wrapper)
  prev?.cleanup?.()

  const template = findTemplateInChildren(wrapper)
  const feEachItems = collectEachItems(wrapper)
  const feEachItemOrder = Array.from(feEachItems.keys())

  // Build records BEFORE wireTree — see wireEach.ts comment.
  const records = new Map<string, EachRecord>()

  for (const [keyValue, elements] of feEachItems) {
    records.set(keyValue, { item: undefined, index: -1, elements, bindings: [] })
  }

  const state: EachState = {
    listId,
    keyField,
    template,
    records,
    childrenOrder: feEachItemOrder,
  }
  setEachState(wrapper, state)

  for (const elements of feEachItems.values()) {
    for (const el of elements) wireTree(el)
  }

  const initialList = listSignal.get() as Array<Record<string, unknown>>

  primeEachStateFromList(state, initialList)

  if (feEachItems.size !== initialList.length) {
    reconcileEachItems(wrapper, state, initialList)
  }

  state.cleanup = listSignal.subscribeDelta((delta) => {
    handleArrayDelta(wrapper, state, delta)
  })
}
