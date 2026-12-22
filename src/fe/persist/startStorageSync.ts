// src/fe/persist/startStorageSync.ts
//
// Attaches ONE `storage` listener and ONE `visibilitychange` listener to
// keep localStorage-backed signals in sync across tabs. Idempotent — the
// module-level `storageSyncStarted` flag ensures only one set of listeners
// per page regardless of how many times it's called.

import { handleStorageEvent } from './handleStorageEvent.ts'
import { handleVisibilityChange } from './handleVisibilityChange.ts'

let storageSyncStarted = false

export function startStorageSync(): void {
  if (storageSyncStarted) return
  storageSyncStarted = true

  if (typeof window === 'undefined') return

  window.addEventListener('storage', handleStorageEvent as (e: StorageEvent) => void)
  document.addEventListener('visibilitychange', handleVisibilityChange)
}

/**
 * Reset the internal "already started" flag — for testing only.
 * Does NOT detach existing listeners (DOM listeners aren't removable without
 * references). After reset, `startStorageSync()` will attach a fresh set on
 * top of any old ones. Old handlers read from `signalsByKey` which `testState()`
 * clears, so they're effectively no-ops in tests.
 */
export function resetStorageSync(): void {
  storageSyncStarted = false
}