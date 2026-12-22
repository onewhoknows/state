export type CreateSignalsOptions = {
    /** Namespace prefix for auto-assigned `__id` values. When set, signals are registered globally. */
    id?: string;
};
export declare function createSignals<T extends Record<string, unknown>>(factory: () => T, options?: CreateSignalsOptions): T & {
    dispose: () => void;
};
//# sourceMappingURL=createSignals.d.ts.map