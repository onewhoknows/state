// src/fe/arr/arr.ts
//
// Mutable array signal with delta protocol. O(1) push/pop/updateAt.
// Each method lives in its own module — this file is the orchestrator.

import { readPersist } from '../persist/readPersist.ts'
import { writePersist } from '../persist/writePersist.ts'
import { createPersist } from '../persist/createPersist.ts'
import { registerPersistKey } from '../persist/registerPersistKey.ts'
import type { ArraySignal, ArrayDelta, Signal, SignalOptions, ArrState } from '../../types.ts'
import { get } from './get.ts'
import { at } from './at.ts'
import { find } from './find.ts'
import { findIndex } from './findIndex.ts'
import { length } from './length.ts'
import { push } from './push.ts'
import { pop } from './pop.ts'
import { updateAt } from './updateAt.ts'
import { unshift } from './unshift.ts'
import { shift } from './shift.ts'
import { insertAt } from './insertAt.ts'
import { removeAt } from './removeAt.ts'
import { removeWhere } from './removeWhere.ts'
import { upsert } from './upsert.ts'
import { move } from './move.ts'
import { set } from './set.ts'
import { moveUp } from './moveUp.ts'
import { moveDown } from './moveDown.ts'
import { subscribe } from './subscribe.ts'
import { subscribeDelta } from './subscribeDelta.ts'
import { untrack } from './untrack.ts'
import { attachSubscribers } from '../subscribers/attachSubscribers.ts'
import { attachDeltaSubscribers } from '../subscribers/attachDeltaSubscribers.ts'
import { flushScheduler } from '../scheduler/flushScheduler.ts'


export function arr<T>(initial: T[], options?: SignalOptions): ArraySignal<T> {
  const items: T[] = [...initial]
  const listSubscribers = new Set<(list: readonly T[]) => void>()
  const deltaSubscribers = new Set<(delta: ArrayDelta<T>) => void>()

  const persist = options ? createPersist(options) : undefined
  if (persist) {
    const stored = readPersist(persist)
    if (Array.isArray(stored)) {
      items.length = 0
      items.push(...(stored as T[]))
    }
  }

  const persistWrite = persist
    ? () => writePersist(persist, items)
    : () => { }

  const emit = (delta: ArrayDelta<T>): void => {
    for (const sub of Array.from(deltaSubscribers)) sub(delta)
    for (const sub of Array.from(listSubscribers)) sub(items)
    flushScheduler()
  }

  const state: ArrState<T> = {
    items,
    listSubscribers,
    deltaSubscribers,
    persistWrite,
    emit,
    signalRef: { current: undefined },
  }

  const s: ArraySignal<T> = {
    __kind: 'array',
    get: get(state),
    at: at(state),
    find: find(state),
    findIndex: findIndex(state),
    length: length(state),
    push: push(state),
    pop: pop(state),
    updateAt: updateAt(state),
    unshift: unshift(state),
    shift: shift(state),
    insertAt: insertAt(state),
    removeAt: removeAt(state),
    removeWhere: removeWhere(state),
    upsert: upsert(state),
    move: move(state),
    moveUp: moveUp(state),
    moveDown: moveDown(state),
    set: set(state),
    subscribe: subscribe(state),
    subscribeDelta: subscribeDelta(state),
    untrack: untrack(state),
  }

  state.signalRef.current = s

  attachSubscribers(s as unknown as Signal<unknown>, listSubscribers as Set<(v: any) => void>)
  attachDeltaSubscribers(s, deltaSubscribers)
  if (persist) registerPersistKey(persist.key, s as unknown as Signal<unknown>, initial)

  return s
}
