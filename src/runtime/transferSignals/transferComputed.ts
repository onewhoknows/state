// src/runtime/transferSignals/transferComputed.ts

import type { Computed, Source } from '../../types.ts'
import { getSubscribers } from '../../fe/subscribers/getSubscribers.ts'


export function transferComputed(oldComp: Computed<unknown>, newComp: Computed<unknown>): void {
  for (const sub of getSubscribers(oldComp as unknown as Source)) {
    newComp.subscribe(sub as (v: unknown) => void)
  }
}
