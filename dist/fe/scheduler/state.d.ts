export type ComputedInternal = {
    __kind: 'computed';
    _depth: number;
    _peekValue(): any;
    _forceRecompute(): void;
};
export declare const state: {
    pendingComputeds: Set<ComputedInternal>;
    isFlushing: boolean;
    /** Resolvers for domSettled() promises waiting for the scheduler to idle. */
    settledResolvers: Array<() => void>;
};
//# sourceMappingURL=state.d.ts.map