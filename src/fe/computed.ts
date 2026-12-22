// src/fe/computed.ts

import { track, withTracking } from './tracking.ts'
import { attachSubscribers } from './subscribers.ts'
import type { Computed, Source } from './types.ts'

export function computed<T>(fn: () => T): Computed<T> {
  let value!: T
  let cached = false
  const deps: Source[] = []
  const subscribers = new Set<(v: T) => void>()

  const recompute = (): void => {
    if (cached) return
    const tracked = new Set<Source>()
    value = withTracking(fn, tracked)

    if (deps.length === 0) {
      for (const dep of tracked) {
        deps.push(dep)
        let isInitial = true
        dep.subscribe(() => {
          if (isInitial) { isInitial = false; return }
          const oldValue = value
          cached = false
          recompute()
          if (!Object.is(oldValue, value)) {
            for (const sub of Array.from(subscribers)) sub(value)
          }
        })
      }
    }
    cached = true
  }

  const c: Computed<T> = {
    __kind: 'computed',
    get: () => { recompute(); track(c); return value },
    subscribe: (fn) => {
      subscribers.add(fn)
      fn(c.get())
      return () => { subscribers.delete(fn) }
    },
  }

  attachSubscribers(c, subscribers as Set<(v: any) => void>)
  return c
}
