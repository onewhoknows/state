// src/fe/persist/readPersist.ts

import type { PersistInfo } from '../../types.ts'

export function readPersist(info: PersistInfo): unknown {
  try {
    const storage = info.type === 'localStorage'
      ? globalThis.localStorage
      : globalThis.sessionStorage

    if (!storage) return undefined
    const raw = storage.getItem(info.key)

    if (raw === null) return undefined
    return JSON.parse(raw)
  } catch {
    return undefined
  }
}
