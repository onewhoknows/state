import type { Signal, Computed, DomContext } from './types.ts';
export type ChangeContext<T = unknown> = DomContext & {
    oldValue: T | undefined;
    newValue: T;
};
export declare function onChange<T>(signal: Signal<T> | Computed<T>, fn: (ctx: ChangeContext<T>) => void): () => void;
//# sourceMappingURL=onChange.d.ts.map