import type { EachItemAccessor } from '../types.ts';
/**
 * Build an `EachItemAccessor` for tests. Thin wrapper over the runtime
 * factory — `index` defaults to 0 for convenience.
 */
export declare function makeEachItem<T>(keyValue: string | number, item: T, index?: number): EachItemAccessor<T>;
//# sourceMappingURL=makeEachItem.d.ts.map