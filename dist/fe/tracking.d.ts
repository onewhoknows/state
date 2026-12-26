import type { Source } from '../types.ts';
export declare let currentTracker: Set<Source> | null;
/** Called by arr/* and obj/* (still hot-path call sites not yet inlined). */
export declare function track(source: Source): void;
/** Called by `computed`. Sets the active tracker, runs `fn`, restores. */
export declare function withTracking<T>(fn: () => T, tracker: Set<Source>): T;
//# sourceMappingURL=tracking.d.ts.map