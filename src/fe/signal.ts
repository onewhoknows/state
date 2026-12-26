// src/fe/signal.ts

import { track } from './tracking.ts'
import { flushScheduler } from './scheduler.ts'
import { shouldDefer, deferNotify } from './batch.ts'
import { makeDomContext } from './makeDomContext.ts'
import { readPersist } from './persist/readPersist.ts'
import { writePersist } from './persist/writePersist.ts'
import { createPersist } from './persist/createPersist.ts'
import { registerPersistKey } from './persist/registerPersistKey.ts'
import type { Signal, SignalOptions, UpdateContext } from '../types.ts'
import { attachSubscribers } from './subscribers/attachSubscribers.ts'


export function signal<T>(initial: T, options?: SignalOptions): Signal<T> {
  let value = initial
  const subscribers = new Set<(v: T) => void>()
  const persist = options ? createPersist(options) : undefined

  if (persist) {
    const stored = readPersist(persist)
    if (stored !== undefined) value = stored as T
  }

  const s: Signal<T> = {
    __kind: 'signal',

    get: () => { track(s); return value },

    set: (newValue) => {
      if (Object.is(newValue, value)) return
      value = newValue
      if (persist) writePersist(persist, value)
      if (shouldDefer()) {
        deferNotify(s)
      } else {
        for (const fn of Array.from(subscribers)) fn(value)
        flushScheduler()
      }
    },

    update: (fn) => {
      const ctx: UpdateContext<T> = { ...makeDomContext(), value, __isUpdateContext: true }
      s.set(fn(ctx))
    },

    subscribe: (fn) => {
      subscribers.add(fn)
      fn(value)
      return () => { subscribers.delete(fn) }
    },

    untrack: () => value,
  }

  attachSubscribers(s, subscribers as Set<(v: any) => void>)
  if (persist) {
    registerPersistKey(persist.key, s as Signal<unknown>, initial)
  }
  return s
}
