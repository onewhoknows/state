// src/fe/tracking.ts
//
// The entire dependency-tracking mechanism lives here.
//
// `currentTracker` is exported as a live binding so signal.ts / computed.ts
// can inline the hot-path null check (`if (currentTracker !== null) ...`)
// and skip the track() function call on every get().
//
// When `currentTracker` is null (the 99.99% case — any read outside a
// computed's first evaluation) the inline check is a single null-test and
// a no-op. Signals pay **zero** tracking cost per read outside first eval.

import type { Source } from '../types.ts'

export let currentTracker: Set<Source> | null = null

/** Called by arr/* and obj/* (still hot-path call sites not yet inlined). */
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
