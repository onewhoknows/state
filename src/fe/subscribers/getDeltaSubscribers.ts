// src/fe/subscribers/getDeltaSubscribers.ts

import { DELTA_SUBSCRIBERS, EMPTY_DELTA_SET, type DeltaSub } from './deltaSubscribersMap.ts'
import type { Source } from '../../types.ts'

export function getDeltaSubscribers<T = any>(source: Source): ReadonlySet<DeltaSub<T>> {
  return (DELTA_SUBSCRIBERS.get(source) ?? EMPTY_DELTA_SET) as unknown as ReadonlySet<DeltaSub<T>>
}
