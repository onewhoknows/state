export type ComputedInternal = {
    __kind: 'computed';
    _depth: number;
    _peekValue(): any;
    _forceRecompute(): void;
};
export declare function scheduleRecompute(c: ComputedInternal): void;
export declare function hasPendingComputeds(): boolean;
export declare function flushScheduler(): void;
export declare function resetScheduler(): void;
//# sourceMappingURL=scheduler.d.ts.map