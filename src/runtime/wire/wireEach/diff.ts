// src/runtime/wire/wireEach/diff.ts

import { lookup } from '../../registry.ts'
import type { EachState } from '../../eachState.ts'
import type { Signal } from '../../../types.ts'
import { reconcileEachItems } from './reconcileEachItems.ts'
import { reorderEachItems } from './reorderEachItems.ts'

export function diff(wrapper: Element, state: EachState): void {
  const currentList = lookup(state.listId)
  if (!currentList || currentList.__kind !== 'signal') return

  const newList = (currentList as Signal<unknown[]>).get() as Array<Record<string, unknown>>

  reconcileEachItems(wrapper, state, newList)
  reorderEachItems(wrapper, state, newList)
}