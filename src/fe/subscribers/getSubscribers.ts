// src/fe/subscribers/getSubscribers.ts

import { SUBSCRIBERS, EMPTY_SET, type Sub } from './subscribersMap.ts'
import type { Source } from '../../types.ts'

export function getSubscribers(source: Source): ReadonlySet<Sub> {
  return SUBSCRIBERS.get(source) ?? EMPTY_SET
}
