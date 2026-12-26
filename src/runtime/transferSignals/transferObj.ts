// src/runtime/transferSignals/transferObj.ts

import type { ObjectSignal, ObjDelta, Source } from '../../types.ts'
import { getSubscribers } from '../../fe/subscribers/getSubscribers.ts'
import { getDeltaSubscribers } from '../../fe/subscribers/getDeltaSubscribers.ts'
import { removePersistSignal } from '../../fe/persist/removePersistSignal.ts'


export function transferObj<T extends object>(
  oldObj: ObjectSignal<T>,
  newObj: ObjectSignal<T>,
): void {
  newObj.set({ ...oldObj.get() })
  for (const sub of getSubscribers(oldObj as unknown as Source)) {
    newObj.subscribe(sub as (obj: Readonly<T>) => void)
  }
  for (const sub of getDeltaSubscribers(oldObj)) {
    newObj.subscribeDelta(sub as (delta: ObjDelta<T>) => void)
  }
  removePersistSignal(oldObj)
}
