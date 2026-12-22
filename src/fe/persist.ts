// src/fe/persist.ts
//
// Persistence helpers. A signal with `{ localStorage: 'key' }` or
// `{ sessionStorage: 'key' }` reads its value from storage on creation and
// writes back on every change. Errors (quota, blocked storage, private mode)
// are silently ignored — a signal still works in memory.

export type PersistInfo = {
  type: 'localStorage' | 'sessionStorage'
  key: string
}

export type PersistConfig =
  | { localStorage: string }
  | { sessionStorage: string }

export function createPersist(config: PersistConfig): PersistInfo {
  if ('localStorage' in config) {
    return { type: 'localStorage', key: config.localStorage }
  }
  return { type: 'sessionStorage', key: config.sessionStorage }
}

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
