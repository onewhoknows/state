import type { ArrState, ArrayDelta } from '../../types.ts';
export declare function subscribeDelta<T>(state: ArrState<T>): (fn: (delta: ArrayDelta<T>) => void) => () => void;
//# sourceMappingURL=subscribeDelta.d.ts.map