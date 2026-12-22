// src/fe/signal.ts

import { track } from './tracking.ts'
import type { Signal } from './types.ts'
import { attachSubscribers } from './subscribers.ts'
import { shouldDefer, deferNotify } from './batch.ts'

export function signal<T>(initial: T): Signal<T> {
  let value = initial
  const subscribers = new Set<(v: T) => void>()

  const s: Signal<T> = {
    __kind: 'signal',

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
      if (shouldDefer()) {
        deferNotify(s)
      } else {
        for (const fn of Array.from(subscribers)) fn(value)
      }
    },

    subscribe: (fn) => {
      subscribers.add(fn)
      fn(value)
      return () => { subscribers.delete(fn) }
    },
  }

  attachSubscribers(s, subscribers as Set<(v: any) => void>)
  return s
}
