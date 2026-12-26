export type ComputedInternal = {
    __kind: 'computed';
    _depth: number;
    _peekValue(): any;
    _forceRecompute(): void;
};
export declare function scheduleRecompute(c: ComputedInternal): void;
/**
 * True when there's at least one scheduled computed waiting to run.
 *
 * Signal.set() checks this before calling flushScheduler() — skips the
 * try/finally + isFlushing round-trip in the common case (signal with no
 * computed consumers, or computed already flushed).
 */
export declare function hasPendingComputeds(): boolean;
export declare function flushScheduler(): void;
export declare function resetScheduler(): void;
//# sourceMappingURL=scheduler.d.ts.map