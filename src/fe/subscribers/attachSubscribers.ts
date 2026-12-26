// src/fe/subscribers/attachSubscribers.ts

import { SUBSCRIBERS, type Sub } from './subscribersMap.ts'
import type { Source } from '../../types.ts'

export function attachSubscribers(source: Source, set: Set<Sub>): void {
  SUBSCRIBERS.set(source, set)
}
