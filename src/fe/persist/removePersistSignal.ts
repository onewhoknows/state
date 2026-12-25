// src/fe/persist/removePersistSignal.ts
//
// Remove a signal from the persist map. Called by `transferSignals` during
// HMR — the old signal's subscribers have been moved to the new signal and
// the old signal is no longer referenced elsewhere (registry replaced, DOM
// has only the id string, subscribers transferred). Without this cleanup
// the map would hold a strong reference to the old signal → memory leak
// proportional to HMR cycle count.
//
// Also deletes the key entirely when the last signal for that key is
// removed — keeps `signalsByKey` from accumulating empty arrays on HMR
// after a persist option is dropped.

import { signalsByKey } from './signalsByKey.ts'

export function removePersistSignal(sig: unknown): void {
  for (const [key, entries] of signalsByKey) {
    const idx = entries.findIndex((e) => e.signal === sig)
    if (idx !== -1) {
      entries.splice(idx, 1)
      if (entries.length === 0) signalsByKey.delete(key)
    }
  }
}
