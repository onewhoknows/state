// src/fe/persist/writePersist.ts

import type { PersistInfo } from '../../types.ts'

export function writePersist(info: PersistInfo, value: unknown): void {
  try {
    const storage = info.type === 'localStorage'
      ? globalThis.localStorage
      : globalThis.sessionStorage

    if (!storage) return
    storage.setItem(info.key, JSON.stringify(value))
  } catch {
    // quota exceeded, private mode, etc. — silently ignore
  }
}
