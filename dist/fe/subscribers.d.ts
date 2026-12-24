import type { Signal, Computed } from '../types.ts';
type Sub = (v: any) => void;
type Source = Signal<any> | Computed<any>;
export declare function attachSubscribers(source: Source, set: Set<Sub>): void;
export declare function getSubscribers(source: Source): ReadonlySet<Sub>;
export {};
//# sourceMappingURL=subscribers.d.ts.map