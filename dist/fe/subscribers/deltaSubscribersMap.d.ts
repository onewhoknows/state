import type { ArrayDelta, ArraySignal } from '../../types.ts';
export type DeltaSub<T> = (delta: ArrayDelta<T>) => void;
export declare const DELTA_SUBSCRIBERS: WeakMap<ArraySignal<any>, Set<DeltaSub<any>>>;
export declare const EMPTY_DELTA_SET: ReadonlySet<DeltaSub<any>>;
//# sourceMappingURL=deltaSubscribersMap.d.ts.map