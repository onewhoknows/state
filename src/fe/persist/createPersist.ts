// src/fe/persist/createPersist.ts

import type { PersistConfig, PersistInfo } from '../../types.ts'

export function createPersist(config: PersistConfig): PersistInfo {
  if ('localStorage' in config) {
    return { type: 'localStorage', key: config.localStorage }
  }
  return { type: 'sessionStorage', key: config.sessionStorage }
}
