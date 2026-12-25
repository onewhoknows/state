// src/fe/persist/handleVisibilityChange.ts

import { signalsByKey } from './signalsByKey.ts'
import { flushPersistWrites } from './writePersist.ts'

export function handleVisibilityChange(): void {
  // Flush pending debounced writes when the tab becomes hidden — the
  // browser may terminate the tab at any point after this fires.
  if (document.visibilityState === 'hidden') {
    flushPersistWrites()
    return
  }

  if (document.visibilityState !== 'visible') return

  // Re-sync from localStorage when the tab becomes visible (may have been
  // updated by another tab while we were hidden)
  for (const [key, entries] of signalsByKey) {
    const raw = localStorage.getItem(key)
    if (raw === null) {
      for (const { signal, initial } of entries) signal.set(initial)
      continue
    }
    try {
      const parsed = JSON.parse(raw)
      for (const { signal } of entries) signal.set(parsed)
    } catch { /* ignore */ }
  }
}
