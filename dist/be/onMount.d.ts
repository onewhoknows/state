import type { Action } from '../fe/types.ts';
import type { MountContext } from '../fe/mountListener.ts';
export type OnMountOptions<A extends any[] = []> = {
    /** Args passed to the action after the MountContext. Must be JSON-serializable. */
    args?: A;
};
export declare function onMount<A extends any[] = []>(action: Action<[MountContext, ...A]>, config?: OnMountOptions<A>): {
    'data-state-on-mount': string;
};
//# sourceMappingURL=onMount.d.ts.map