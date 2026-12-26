// src/fe/obj/obj.ts
//
// Mutable object signal with delta protocol. O(1) setProp. Each method lives
// in its own module — this file is the orchestrator.
//
// The internal object is mutated in place so the reference returned by get()
// stays live. Every mutation emits either a `prop` delta (surgical — fires
// only that prop's subscribers) or a `set` delta (full-replace fallback —
// fires every prop subscriber).

import { readPersist } from '../persist/readPersist.ts'
import { writePersist } from '../persist/writePersist.ts'
import { createPersist } from '../persist/createPersist.ts'
import { registerPersistKey } from '../persist/registerPersistKey.ts'
import type { ObjectSignal, ObjDelta, Signal, SignalOptions, ObjState } from '../../types.ts'
import { get } from './get.ts'
import { setProp } from './setProp.ts'
import { assign } from './assign.ts'
import { assignWith } from './assignWith.ts'
import { set } from './set.ts'
import { subscribe } from './subscribe.ts'
import { subscribeDelta } from './subscribeDelta.ts'
import { prop } from './prop.ts'
import { untrack } from './untrack.ts'
import { attachSubscribers } from '../subscribers/attachSubscribers.ts'
import { attachDeltaSubscribers } from '../subscribers/attachDeltaSubscribers.ts'
import { flushScheduler } from '../scheduler/flushScheduler.ts'


export function obj<T extends object>(initial: T, options?: SignalOptions): ObjectSignal<T> {
  const data: T = { ...initial }
  const objSubscribers = new Set<(obj: Readonly<T>) => void>()
  const deltaSubscribers = new Set<(delta: ObjDelta<T>) => void>()
  const propSubscribers = new Map<keyof T, Set<(value: any) => void>>()
  const propSignals = new Map<keyof T, any>()

  const persist = options ? createPersist(options) : undefined
  if (persist) {
    const stored = readPersist(persist)
    if (stored && typeof stored === 'object') {
      Object.assign(data, stored)
    }
  }

  const persistWrite = persist
    ? () => writePersist(persist, data)
    : () => { }

  const emit = (delta: ObjDelta<T>): void => {
    if (delta.kind === 'prop') {
      const subs = propSubscribers.get(delta.key)
      if (subs) for (const sub of Array.from(subs)) sub(delta.value)
    } else {
      // `set` — every prop may have changed; fire every prop subscriber.
      for (const [key, subs] of Array.from(propSubscribers)) {
        const value = data[key]
        for (const sub of Array.from(subs)) sub(value)
      }
    }
    for (const sub of Array.from(deltaSubscribers)) sub(delta)
    for (const sub of Array.from(objSubscribers)) sub(data)
    flushScheduler()
  }

  const state: ObjState<T> = {
    obj: data,
    objSubscribers,
    deltaSubscribers,
    propSubscribers,
    propSignals,
    persistWrite,
    emit,
    signalRef: { current: undefined },
  }

  const s: ObjectSignal<T> = {
    __kind: 'object',
    get: get(state),
    setProp: setProp(state),
    assign: assign(state),
    assignWith: assignWith(state),
    set: set(state),
    subscribe: subscribe(state),
    subscribeDelta: subscribeDelta(state),
    prop: prop(state),
    untrack: untrack(state),
  }

  state.signalRef.current = s

  attachSubscribers(s as unknown as Signal<unknown>, objSubscribers as Set<(v: any) => void>)
  attachDeltaSubscribers(s, deltaSubscribers)
  if (persist) registerPersistKey(persist.key, s as unknown as Signal<unknown>, initial)

  return s
}
