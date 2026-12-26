import type { ObjState, ObjDelta } from '../../types.ts';
export declare function subscribeDelta<T extends object>(state: ObjState<T>): (fn: (delta: ObjDelta<T>) => void) => () => void;
//# sourceMappingURL=subscribeDelta.d.ts.map