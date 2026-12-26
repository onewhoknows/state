// src/runtime/transferSignals/handleRemovedKey.ts

import { unregister } from '../registry.ts'
import { removePersistSignal } from '../../fe/persist/removePersistSignal.ts'


type Value = { __kind?: string; __id?: string }


export function handleRemovedKey(oldVal: Value | undefined): void {
  if (oldVal?.__id) unregister(oldVal.__id)

  if (oldVal?.__kind === 'signal' || oldVal?.__kind === 'array' || oldVal?.__kind === 'object') {
    removePersistSignal(oldVal)
  }
}
