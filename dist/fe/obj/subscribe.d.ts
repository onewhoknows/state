import type { ObjState } from '../../types.ts';
export declare function subscribe<T extends object>(state: ObjState<T>): (fn: (obj: Readonly<T>) => void) => () => void;
//# sourceMappingURL=subscribe.d.ts.map