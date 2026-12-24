import type { Source } from '../types.ts';
/** Called by `Signal.get()` / `Computed.get()`. One null-check in the hot path. */
export declare function track(source: Source): void;
/** Called by `computed`. Sets the active tracker, runs `fn`, restores. */
export declare function withTracking<T>(fn: () => T, tracker: Set<Source>): T;
//# sourceMappingURL=tracking.d.ts.map