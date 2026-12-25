// src/fe/persist/signalsByKey.ts
//
// Shared registry of persistent signals keyed by storage key. Populated by
// `registerPersistKey` (called by `signal()` when a `localStorage` /
// `sessionStorage` option is provided) and read by `handleStorageEvent` /
// `handleVisibilityChange` to know which signals to update on external
// storage changes, and by `removePersistSignal` for HMR cleanup.

import type { PersistEntry } from '../../types.ts'

export const signalsByKey = new Map<string, PersistEntry[]>()
