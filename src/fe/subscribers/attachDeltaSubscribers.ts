// src/fe/subscribers/attachDeltaSubscribers.ts

import { DELTA_SUBSCRIBERS, type DeltaSub } from './deltaSubscribersMap.ts'
import type { Source } from '../../types.ts'

export function attachDeltaSubscribers<T>(
  source: Source,
  set: Set<DeltaSub<T>>,
): void {
  DELTA_SUBSCRIBERS.set(source, set as unknown as Set<DeltaSub>)
}
