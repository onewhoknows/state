// src/runtime/wire/wireEach/wireEachFromArray.ts

import { wireTree } from '../wireTree.ts'
import { setEachState, getEachState, type EachState } from '../../eachState.ts'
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

  const state: EachState = {
    listId,
    keyField,
    template,
    children: feEachItems,
    childrenOrder: feEachItemOrder,
    bindings: new Map(),
    lastItems: new Map(),
    itemsByKey: new Map(),
    indexByKey: new Map(),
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
