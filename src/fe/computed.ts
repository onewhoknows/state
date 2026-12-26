// src/fe/computed.ts

import { withTracking, currentTracker } from './tracking.ts'
import { makeDomContext } from './makeDomContext.ts'
import { scheduleRecompute } from './scheduler/scheduleRecompute.ts'
import type { ComputedInternal } from './scheduler/state.ts'
import type { Computed, Source, DomContext } from '../types.ts'
import { attachSubscribers } from './subscribers/attachSubscribers.ts'
import type { Sub } from './subscribers/subscribersMap.ts'

export function computed<T>(fn: (ctx: DomContext) => T): Computed<T> {
  let value!: T
  let cached = false
  let depth = 1
  const deps: Source[] = []
  const depUnsubs: Array<() => void> = []
  const subscribers = new Set<(v: T) => void>()
  let cRef: WeakRef<Computed<T>> | null = null

  const disposeDeps = (): void => {
    for (const unsub of depUnsubs) unsub()
    depUnsubs.length = 0
    deps.length = 0
    cached = false
  }

  const recompute = (): void => {
    if (cached) return
    const tracked = new Set<Source>()
    const ctx = makeDomContext()
    value = withTracking(() => fn(ctx), tracked)

    if (deps.length === 0) {
      let maxDepDepth = 0
      for (const dep of tracked) {
        const depDepth =
          dep.__kind === 'signal' ||
            dep.__kind === 'array' ||
            dep.__kind === 'object' ||
            dep.__kind === 'propSignal'
            ? 0
            : ((dep as unknown as ComputedInternal)._depth)

        if (depDepth > maxDepDepth) maxDepDepth = depDepth
      }

      depth = maxDepDepth + 1
      const derefed = cRef?.deref()
      if (derefed) (derefed as any)._depth = depth

      for (const dep of tracked) {
        deps.push(dep)
        let isInitial = true
        let unsubSelf: (() => void) | null = null
        const cb = ((_v: unknown): void => {
          if (isInitial) {
            isInitial = false
            return
          }
          const c = cRef?.deref()
          if (!c) {
            unsubSelf?.()
            return
          }
          scheduleRecompute(c as unknown as ComputedInternal)
        }) as Sub & { __isDepCallback: true }
        cb.__isDepCallback = true
        unsubSelf = dep.subscribe(cb)
        depUnsubs.push(unsubSelf)
      }
    }
    cached = true
  }

  const c: Computed<T> = {
    __kind: 'computed',

    get: () => {
      if (!cached) recompute()
      if (currentTracker !== null) currentTracker.add(c)
      return value
    },

    subscribe: (fn) => {
      subscribers.add(fn)
      fn(c.get())
      return () => {
        subscribers.delete(fn)
        if (subscribers.size === 0) {
          disposeDeps()
        }
      }
    },

    untrack: () => {
      recompute()
      return value
    },
  }

  Object.assign(c, {
    _depth: depth,
    _peekValue: () => value,
    _forceRecompute: () => {
      cached = false
      recompute()
    },
  })

  cRef = new WeakRef(c)

  attachSubscribers(c, subscribers as Set<(v: any) => void>)
  return c
}
