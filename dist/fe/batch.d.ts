import type { Signal } from '../types.ts';
export declare let batchDepth: number;
export declare let flushing: boolean;
export declare function deferNotify(sig: Signal<any>): void;
export declare function batch<T>(fn: () => T): T;
export declare function resetBatch(): void;
//# sourceMappingURL=batch.d.ts.map