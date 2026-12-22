import type { Signal } from './types.ts';
export declare function shouldDefer(): boolean;
export declare function deferNotify(sig: Signal<any>): void;
export declare function batch<T>(fn: () => T): T;
//# sourceMappingURL=batch.d.ts.map