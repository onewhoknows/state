// src/fe/persist/createPersist.ts

import type { PersistOptions, PersistInfo } from '../../types.ts'

export function createPersist(config: PersistOptions): PersistInfo {
  if ('localStorage' in config) {
    return { type: 'localStorage', key: config.localStorage }
  }
  return { type: 'sessionStorage', key: config.sessionStorage }
}
