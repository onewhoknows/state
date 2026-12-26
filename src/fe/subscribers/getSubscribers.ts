// src/fe/subscribers/getSubscribers.ts

import { SUBSCRIBERS, EMPTY_SET, type Sub } from './subscribersMap.ts'
import type { Source } from '../../types.ts'

export function getSubscribers(source: Source): ReadonlySet<Sub> | readonly Sub[] {
  return SUBSCRIBERS.get(source) ?? EMPTY_SET
}

/**
 * Subscriber count for a source — backend-agnostic. Use this instead of
 * `getSubscribers(source).size`: the raw return is a union and `.size` only
 * exists on the Set branch (Array-backed `signal` doesn't have it).
 *
 * Branches: unattached → 0; Array-backed → .length; Set-backed → .size.
 */
export function subscriberCount(source: Source): number {
  const subs = SUBSCRIBERS.get(source)
  if (!subs) return 0
  return Array.isArray(subs) ? subs.length : (subs as ReadonlySet<Sub>).size
}
