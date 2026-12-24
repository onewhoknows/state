// src/fe/tracking.ts
//
// The entire dependency-tracking mechanism lives here.
//
// When `currentTracker` is null (the 99.99% case — any read outside a
// computed's first evaluation) `track()` is a single null-check and a
// no-op. Signals pay **zero** tracking cost per read outside first eval.
//
// Only `computed`'s first evaluation sets `currentTracker` to a Set,
// runs the closure, and reads the Set afterward to discover its deps.

import type { Source } from '../types.ts'

let currentTracker: Set<Source> | null = null

/** Called by `Signal.get()` / `Computed.get()`. One null-check in the hot path. */
export function track(source: Source): void {
  if (currentTracker !== null) {
    currentTracker.add(source)
  }
}

/** Called by `computed`. Sets the active tracker, runs `fn`, restores. */
export function withTracking<T>(fn: () => T, tracker: Set<Source>): T {
  const prev = currentTracker
  currentTracker = tracker
  try {
    return fn()
  } finally {
    currentTracker = prev
  }
}
