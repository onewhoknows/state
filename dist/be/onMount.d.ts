import type { Action, DomContext } from '../fe/types.ts';
export type OnMountOptions<A extends any[] = []> = {
    /** Args passed to the action after the DomContext. Must be JSON-serializable. */
    args?: A;
};
export declare function onMount<A extends any[] = []>(action: Action<[DomContext, ...A]>, config?: OnMountOptions<A>): {
    'data-state-on-mount': string;
};
//# sourceMappingURL=onMount.d.ts.map