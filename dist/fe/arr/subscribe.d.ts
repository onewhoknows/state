import type { ArrState } from '../../types.ts';
export declare function subscribe<T>(state: ArrState<T>): (fn: (list: readonly T[]) => void) => () => void;
//# sourceMappingURL=subscribe.d.ts.map