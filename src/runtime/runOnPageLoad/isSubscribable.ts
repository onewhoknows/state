// src/runtime/runOnPageLoad/isSubscribable.ts

import type { Source } from '../../types.ts'

/**
 * True when the given value is a signal/computed/propSignal — i.e., a
 * reactive source that `reapplyState` can read the current value from.
 * Excludes actions (functions), arrays, objects (which don't have a
 * `get()` in the same sense — they're not used as text/attribute sources).
 */
export function isSubscribable(s: unknown): s is Source {
  if (!s || typeof s !== 'object') return false
  const kind = (s as { __kind?: unknown }).__kind
  return kind === 'signal' || kind === 'computed' || kind === 'propSignal'
}
