export type ComputedInternal = {
    __kind: 'computed';
    _depth: number;
    _peekValue(): any;
    _forceRecompute(): void;
};
export declare const state: {
    pendingComputeds: Set<ComputedInternal>;
    isFlushing: boolean;
};
//# sourceMappingURL=state.d.ts.map