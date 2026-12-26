import type { ObjState, PropSignal } from '../../types.ts';
export declare function prop<T extends object>(state: ObjState<T>): <K extends keyof T>(key: K) => PropSignal<T[K]>;
//# sourceMappingURL=prop.d.ts.map