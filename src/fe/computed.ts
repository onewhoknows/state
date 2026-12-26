// src/fe/computed.ts
//
// Computed value with cached dependencies.
//
// Two disposal mechanisms work together:
//
//   1. Ref-counting — when the last external subscriber unsubscribes, the
//      computed unsubscribes from all its deps. Cascading: if a dep was
//      another computed with no other subscribers, it also disposes.
//      Guarded by `subscribers.size === 0` — a computed with .get()-only
//      access (no .subscribe call ever) never triggers this path.
//
//   2. WeakRef — the dep subscription callback holds a WeakRef to the
//      computed. When a computed is dropped (e.g. .get()-only use where
//      no subscriber ever existed), GC can collect it and the callback
//      self-unsubscribes on next fire. Covers the ref-counting blind spot
//      (never-subscribed computeds retain a strong ref to themselves via
//      the dep callback otherwise).

import { withTracking, currentTracker } from './tracking.ts'
import { makeDomContext } from './makeDomContext.ts'
import { scheduleRecompute, type ComputedInternal } from './scheduler.ts'
import type { Computed, Source, DomContext } from '../types.ts'
import { attachSubscribers } from './subscribers/attachSubscribers.ts'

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
        const cb = (): void => {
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
        }
        unsubSelf = dep.subscribe(cb)
        depUnsubs.push(unsubSelf)
      }
    }
    cached = true
  }

  const c: Computed<T> = {
    __kind: 'computed',

    // Inlined cache check + track — removes 2 function calls per cached
    // get(). recompute() itself still guards `if (cached) return` (used
    // by untrack's direct call path), but get() short-circuits before
    // ever calling it when cached.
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
