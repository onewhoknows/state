// src/fe/subscribers/attachDeltaSubscribers.ts

import { DELTA_SUBSCRIBERS, type DeltaSub } from './deltaSubscribersMap.ts'
import type { ArraySignal } from '../../types.ts'

export function attachDeltaSubscribers<T>(
  arr: ArraySignal<T>,
  set: Set<DeltaSub<T>>,
): void {
  DELTA_SUBSCRIBERS.set(
    arr as unknown as ArraySignal<any>,
    set as unknown as Set<DeltaSub<any>>,
  )
}
