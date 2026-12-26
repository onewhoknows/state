import type { ObjState } from '../../types.ts';
export declare function setProp<T extends object>(state: ObjState<T>): <K extends keyof T>(key: K, value: T[K]) => void;
//# sourceMappingURL=setProp.d.ts.map