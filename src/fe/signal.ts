// src/fe/signal.ts

import { track } from './tracking.ts'
import { attachSubscribers } from './subscribers.ts'
import { shouldDefer, deferNotify } from './batch.ts'
import { flushScheduler } from './scheduler.ts'
import type { Signal, SignalOptions } from './types.ts'
import { createPersist, readPersist, writePersist, registerPersistKey } from './persist/index.ts'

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

    untrack: () => value,

    get: () => {
      track(s)
      return value
    },

    set: (next) => {
      const newValue = typeof next === 'function'
        ? (next as (prev: T) => T)(value)
        : next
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

    subscribe: (fn) => {
      subscribers.add(fn)
      fn(value)
      return () => { subscribers.delete(fn) }
    },
  }

  attachSubscribers(s, subscribers as Set<(v: any) => void>)
  if (persist) {
    registerPersistKey(persist.key, s as Signal<unknown>, initial)
  }
  return s
}
