// src/fe/persist/handleVisibilityChange.ts

import { signalsByKey } from './signalsByKey.ts'

export function handleVisibilityChange(): void {
  if (document.visibilityState !== 'visible') return

  for (const [key, entries] of signalsByKey) {
    const raw = localStorage.getItem(key)

    if (raw === null) {
      for (const { signal, initial } of entries) {
        signal.set(initial)
      }
      continue
    }

    try {
      const parsed = JSON.parse(raw)

      for (const { signal } of entries) {
        signal.set(parsed)
      }
    } catch { /* ignore */ }
  }
}
