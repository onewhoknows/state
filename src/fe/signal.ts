// src/fe/signal.ts

import { currentTracker } from './tracking.ts'
import { batchDepth, flushing, deferNotify } from './batch.ts'
import { makeDomContext } from './makeDomContext.ts'
import { readPersist } from './persist/readPersist.ts'
import { writePersist } from './persist/writePersist.ts'
import { createPersist } from './persist/createPersist.ts'
import { registerPersistKey } from './persist/registerPersistKey.ts'
import type { Signal, SignalOptions, UpdateContext } from '../types.ts'
import { attachSubscribers } from './subscribers/attachSubscribers.ts'
import { hasPendingComputeds } from './scheduler/hasPendingComputeds.ts'
import { flushScheduler } from './scheduler/flushScheduler.ts'


export function signal<T>(initial: T, options?: SignalOptions): Signal<T> {
  let value = initial
  // Array (not Set) — direct index iteration avoids per-set Array.from
  // allocation. Insertion-order preservation matches Set semantics. Length
  // is snapshotted before each fire to preserve Set's "new subs added
  // during iteration are not notified this round" behavior.
  const subscribers: Array<(v: T) => void> = []
  // Deferred removals — a subscriber that unsubscribes during a fire can't
  // splice the array mid-iteration (would skip the next index). Queue here
  // and drain once the fire completes.
  const pendingRemovals = new Set<(v: T) => void>()
  // Nested-set depth. A subscriber calling .set() on the same signal
  // recurses — this counter ensures pendingRemovals only drains at the
  // outermost set (matches Set+Array.from snapshot semantics).
  let firing = 0

  const persist = options ? createPersist(options) : undefined

  if (persist) {
    const stored = readPersist(persist)
    if (stored !== undefined) value = stored as T
  }

  const s: Signal<T> = {
    __kind: 'signal',

    // Inlined `track(s)` — track was a single null-check + add. Removes
    // a function call per get(). `currentTracker` is a live binding so
    // reads observe the latest value pushed by withTracking().
    get: () => {
      if (currentTracker !== null) currentTracker.add(s)
      return value
    },

    set: (newValue) => {
      if (Object.is(newValue, value)) return
      value = newValue
      if (persist) writePersist(persist, value)

      // Inlined `shouldDefer()` — direct comparison on the live-bound
      // module variables, no function call.
      if (batchDepth > 0 || flushing) {
        deferNotify(s)
        return
      }

      firing++
      try {
        // Snapshot the length before iterating — new subscribers added
        // during the fire are NOT called this round (Set+Array.from
        // semantics). Removals during the fire are deferred via
        // pendingRemovals (see subscribe's unsub callback).
        const len = subscribers.length
        for (let i = 0; i < len; i++) {
          subscribers[i](value)
        }
      } finally {
        firing--
        // Only drain when we're back to the outermost set. Nested sets
        // share the pendingRemovals queue — must wait for their caller.
        if (firing === 0 && pendingRemovals.size > 0) {
          // Reverse walk — splice shifts subsequent indices, so a forward
          // walk would skip entries.
          for (let i = subscribers.length - 1; i >= 0; i--) {
            if (pendingRemovals.has(subscribers[i])) {
              subscribers.splice(i, 1)
            }
          }
          pendingRemovals.clear()
        }
      }

      // Skip flushScheduler() entirely when nothing is pending — saves
      // the try/finally + isFlushing round-trip on the common case
      // (signals with no computed consumers).
      if (hasPendingComputeds()) flushScheduler()
    },

    update: (fn) => {
      const ctx: UpdateContext<T> = { ...makeDomContext(), value, __isUpdateContext: true }
      s.set(fn(ctx))
    },

    subscribe: (fn) => {
      // Cancel a pending removal if this fn was unsubscribed during a fire
      // and is now re-subscribing. O(1) on the Set (no-op if absent).
      pendingRemovals.delete(fn)
      // Dedup — match Set.add semantics (no-op for an already-subscribed
      // fn). `fn(value)` still fires immediately, matching current behavior.
      if (subscribers.indexOf(fn) === -1) {
        subscribers.push(fn)
      }
      fn(value)
      return () => {
        if (firing > 0) {
          // Defer — array can't be spliced while it's being iterated.
          pendingRemovals.add(fn)
        } else {
          const i = subscribers.indexOf(fn)
          if (i !== -1) subscribers.splice(i, 1)
        }
      }
    },

    untrack: () => value,
  }

  attachSubscribers(s, subscribers as Array<(v: any) => void>)
  if (persist) {
    registerPersistKey(persist.key, s as Signal<unknown>, initial)
  }
  return s
}
