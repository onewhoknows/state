import type { Source } from '../../types.ts';
export type DeltaSub<T = any> = (delta: T) => void;
export declare const DELTA_SUBSCRIBERS: WeakMap<Source, Set<DeltaSub<any>>>;
export declare const EMPTY_DELTA_SET: ReadonlySet<DeltaSub>;
//# sourceMappingURL=deltaSubscribersMap.d.ts.map