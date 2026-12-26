import type { Source } from '../../types.ts';
export type Sub = (v: any) => void;
export declare const SUBSCRIBERS: WeakMap<Source, Set<Sub>>;
export declare const EMPTY_SET: ReadonlySet<Sub>;
//# sourceMappingURL=subscribersMap.d.ts.map