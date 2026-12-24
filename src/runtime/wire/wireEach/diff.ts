// src/runtime/wire/wireEach/diff.ts

import { lookup } from '../../registry.ts'
import type { EachState } from '../../eachState.ts'
import type { Signal } from '../../../fe/types.ts'
import { removeRows } from './removeRows.ts'
import { addRows } from './addRows.ts'
import { updateRows } from './updateRows.ts'
import { reorderRows } from './reorderRows.ts'

export function diff(wrapper: Element, state: EachState): void {
  const currentList = lookup(state.listId)
  if (!currentList || currentList.__kind !== 'signal') return

  const newList = (currentList as Signal<unknown[]>).get() as Array<Record<string, unknown>>

  removeRows(state, newList)
  addRows(wrapper, state, newList)
  updateRows(state, newList)
  reorderRows(wrapper, state, newList)
}
