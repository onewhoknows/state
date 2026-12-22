// src/fe/persist/handleStorageEvent.ts

import { signalsByKey } from './signalsByKey.ts'

export function handleStorageEvent(
  e: Pick<StorageEvent, 'key' | 'newValue' | 'storageArea'>,
): void {
  if (!e.key) return
  // Only sync localStorage — sessionStorage is per-tab (no cross-tab sync possible)
  if (e.storageArea !== localStorage) return

  const entries = signalsByKey.get(e.key)
  if (!entries) return

  if (e.newValue === null) {
    // Key was removed in another tab → reset signals to their initial value
    for (const { signal, initial } of entries) signal.set(initial)
    return
  }

  let parsed: unknown

  try {
    parsed = JSON.parse(e.newValue)
  } catch {
    return
  }

  for (const { signal } of entries) {
    signal.set(parsed)
  }
}
