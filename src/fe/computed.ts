// src/fe/computed.ts

import { track, withTracking } from './tracking.ts'
import { attachSubscribers } from './subscribers.ts'
import { scheduleRecompute, type ComputedInternal } from './scheduler.ts'
import { makeDomContext } from './makeDomContext.ts'
import type { Computed, Source, DomContext } from '../types.ts'

export function computed<T>(fn: (ctx: DomContext) => T): Computed<T> {
  let value!: T
  let cached = false
  let depth = 1
  const deps: Source[] = []
  const subscribers = new Set<(v: T) => void>()

  const recompute = (): void => {
    if (cached) return
    const tracked = new Set<Source>()
    const ctx = makeDomContext()
    value = withTracking(() => fn(ctx), tracked)

    if (deps.length === 0) {
      let maxDepDepth = 0
      for (const dep of tracked) {
        const depDepth = dep.__kind === 'signal' ? 0 : ((dep as unknown as ComputedInternal)._depth)
        if (depDepth > maxDepDepth) maxDepDepth = depDepth
      }
      depth = maxDepDepth + 1
        ; (c as any)._depth = depth

      for (const dep of tracked) {
        deps.push(dep)
        let isInitial = true
        dep.subscribe(() => {
          if (isInitial) { isInitial = false; return }
          scheduleRecompute(c as unknown as ComputedInternal)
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
    untrack: () => { recompute(); return value },
  }

  Object.assign(c, {
    _depth: depth,
    _peekValue: () => value,
    _forceRecompute: () => { cached = false; recompute() },
  })

  attachSubscribers(c, subscribers as Set<(v: any) => void>)
  return c
}
