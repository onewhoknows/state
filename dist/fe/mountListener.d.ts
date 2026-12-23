import type { Action, MountContext } from './types.ts';
export declare function mountListener<A extends any[] = [], R = void>(fn: (context: MountContext, ...args: A) => R): Action<[MountContext, ...A], R>;
//# sourceMappingURL=mountListener.d.ts.map