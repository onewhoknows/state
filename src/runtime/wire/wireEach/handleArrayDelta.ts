// src/runtime/wire/wireEach/handleArrayDelta.ts
//
// Dispatch array delta to the corresponding each handler, then maintain
// `state.indexByKey` in lockstep. The delta handlers (addOneEachItem, etc.)
// own DOM + children + childrenOrder bookkeeping; this file owns
// indexByKey bookkeeping — one place to reason about, one place to test.
//
// Push / pop at the end are O(1) index-update (no shift needed when
// delta.index is at or past the tail). Mid-list mutations are O(n) in
// indexByKey size — unavoidable with a flat integer index model, and
// still cheaper than the O(n) list scan that O(1) resolution replaces.

import type { EachState } from '../../eachState.ts'
import type { ArrayDelta } from '../../../types.ts'
import { addOneEachItem } from './addOneEachItem.ts'
import { removeOneEachItem } from './removeOneEachItem.ts'
import { updateOneEachItem } from './updateOneEachItem.ts'
import { moveOneEachItem } from './moveOneEachItem.ts'
import { reconcileEachItems } from './reconcileEachItems/reconcileEachItems.ts'

export function handleArrayDelta(
  wrapper: Element,
  state: EachState,
  delta: ArrayDelta<unknown>,
): void {
  const order = state.childrenOrder
  if (!order) return

  switch (delta.kind) {
    case 'add': {
      const keyValue = String((delta.item as Record<string, unknown>)[state.keyField])
      addOneEachItem(wrapper, state, delta.item, delta.index, keyValue)
      if (state.indexByKey) {
        const currentSize = state.indexByKey.size
        if (delta.index < currentSize) {
          // Mid-list insert — bump every entry at >= delta.index up by 1.
          for (const [k, v] of state.indexByKey) {
            if (v >= delta.index) state.indexByKey.set(k, v + 1)
          }
        }
        // Push at end — no shift, just record the new key's position.
        state.indexByKey.set(keyValue, delta.index)
      }
      break
    }
    case 'remove': {
      const keyValue = order[delta.index]
      if (!keyValue) return
      removeOneEachItem(state, delta.index, keyValue)
      if (state.indexByKey) {
        state.indexByKey.delete(keyValue)
        const newSize = state.indexByKey.size
        if (delta.index < newSize) {
          // Mid-list remove — every entry after delta.index shifts down by 1.
          for (const [k, v] of state.indexByKey) {
            if (v > delta.index) state.indexByKey.set(k, v - 1)
          }
        }
        // Pop at end — no shift needed.
      }
      break
    }
    case 'update': {
      const keyValue = order[delta.index]
      if (!keyValue) return
      updateOneEachItem(state, keyValue, delta.item)
      // Position unchanged — indexByKey needs no update.
      break
    }
    case 'move': {
      const keyValue = order[delta.from]
      if (!keyValue) return
      moveOneEachItem(wrapper, state, delta.from, delta.to, keyValue)
      if (state.indexByKey && delta.from !== delta.to) {
        if (delta.from < delta.to) {
          // Forward move: entries at (from, to] shift down by 1.
          // The moved key sits at `from` (excluded from the shift
          // condition) and gets re-set below.
          for (const [k, v] of state.indexByKey) {
            if (v > delta.from && v <= delta.to) state.indexByKey.set(k, v - 1)
          }
        } else {
          // Backward move: entries at [to, from) shift up by 1.
          for (const [k, v] of state.indexByKey) {
            if (v >= delta.to && v < delta.from) state.indexByKey.set(k, v + 1)
          }
        }
        state.indexByKey.set(keyValue, delta.to)
      }
      break
    }
    case 'set': {
      reconcileEachItems(wrapper, state, delta.list as Array<Record<string, unknown>>)
      // reconcileEachItems → scanAndUpdate rebuilds indexByKey from newList.
      break
    }
  }
}
