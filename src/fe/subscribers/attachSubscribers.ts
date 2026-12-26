// src/fe/subscribers/attachSubscribers.ts

import { SUBSCRIBERS, type Sub } from './subscribersMap.ts'
import type { Source } from '../../types.ts'

/**
 * Attach a source's subscriber collection to the global WeakMap.
 *
 * Accepts either a ReadonlySet or a readonly Array. The Array path is used
 * by signal.ts (Phase 3 — avoids per-set Array.from allocation). The Set
 * path is retained for computed/arr/obj.
 */
export function attachSubscribers(
  source: Source,
  subscribers: ReadonlySet<Sub> | readonly Sub[],
): void {
  SUBSCRIBERS.set(source, subscribers)
}
