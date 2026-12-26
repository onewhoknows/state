// src/fe/subscribers/getDeltaSubscribers.ts

import { DELTA_SUBSCRIBERS, EMPTY_DELTA_SET, type DeltaSub } from './deltaSubscribersMap.ts'
import type { ArraySignal } from '../../types.ts'

export function getDeltaSubscribers<T>(arr: ArraySignal<T>): ReadonlySet<DeltaSub<T>> {
  return (DELTA_SUBSCRIBERS.get(arr as unknown as ArraySignal<any>) ?? EMPTY_DELTA_SET) as unknown as ReadonlySet<DeltaSub<T>>
}
