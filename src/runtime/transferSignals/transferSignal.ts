// src/runtime/transferSignals/transferSignal.ts

import type { Signal, Source } from '../../types.ts'
import { getSubscribers } from '../../fe/subscribers/getSubscribers.ts'
import { removePersistSignal } from '../../fe/persist/removePersistSignal.ts'


export function transferSignal(oldSig: Signal<unknown>, newSig: Signal<unknown>): void {
  newSig.set(oldSig.get())

  for (const sub of getSubscribers(oldSig as unknown as Source)) {
    newSig.subscribe(sub as (v: unknown) => void)
  }

  removePersistSignal(oldSig)
}
