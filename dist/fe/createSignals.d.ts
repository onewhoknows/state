import type { CreateSignalsOptions } from '../types.ts';
export declare function createSignals<T extends Record<string, unknown>>(factory: () => T, options?: CreateSignalsOptions): T & {
    dispose: () => void;
};
//# sourceMappingURL=createSignals.d.ts.map