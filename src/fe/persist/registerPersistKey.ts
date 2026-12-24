// src/fe/persist/registerPersistKey.ts

import type { Signal } from '../../types.ts'
import { signalsByKey } from './signalsByKey.ts'

export function registerPersistKey(
  key: string,
  signal: Signal<unknown>,
  initial: unknown,
): void {
  let arr = signalsByKey.get(key)

  if (!arr) {
    arr = []
    signalsByKey.set(key, arr)
  }

  arr.push({ signal, initial })
}
