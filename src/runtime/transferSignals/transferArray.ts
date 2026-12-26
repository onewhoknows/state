// src/runtime/transferSignals/transferArray.ts

import type { ArraySignal, ArrayDelta, Source } from '../../types.ts'
import { getSubscribers } from '../../fe/subscribers/getSubscribers.ts'
import { getDeltaSubscribers } from '../../fe/subscribers/getDeltaSubscribers.ts'
import { removePersistSignal } from '../../fe/persist/removePersistSignal.ts'


export function transferArray(
  oldArr: ArraySignal<unknown>,
  newArr: ArraySignal<unknown>,
): void {
  newArr.set([...oldArr.get()])
  for (const sub of getSubscribers(oldArr as unknown as Source)) {
    newArr.subscribe(sub as (list: readonly unknown[]) => void)
  }
  for (const sub of getDeltaSubscribers(oldArr)) {
    newArr.subscribeDelta(sub as (delta: ArrayDelta<unknown>) => void)
  }
  removePersistSignal(oldArr)
}
