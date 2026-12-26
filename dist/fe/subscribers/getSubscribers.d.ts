import { type Sub } from './subscribersMap.ts';
import type { Source } from '../../types.ts';
export declare function getSubscribers(source: Source): ReadonlySet<Sub> | readonly Sub[];
/**
 * Subscriber count for a source — backend-agnostic. Use this instead of
 * `getSubscribers(source).size`: the raw return is a union and `.size` only
 * exists on the Set branch (Array-backed `signal` doesn't have it).
 *
 * Branches: unattached → 0; Array-backed → .length; Set-backed → .size.
 */
export declare function subscriberCount(source: Source): number;
//# sourceMappingURL=getSubscribers.d.ts.map