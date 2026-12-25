import type { Action, MountContext, EachItemAccessor } from '../types.ts';
export declare function onMount<E extends Element, A extends Record<string, unknown> = Record<string, unknown>>(action: Action<[MountContext<E, unknown, A>], void>, config?: {
    args?: A;
    row?: never;
}): {
    'data-state-on-mount': string;
};
export declare function onMount<E extends Element, T, A extends Record<string, unknown> = Record<string, unknown>>(action: Action<[MountContext<E, T, A>], void>, config: {
    row: EachItemAccessor<T>;
    args?: A;
}): {
    'data-state-on-mount': string;
};
//# sourceMappingURL=onMount.d.ts.map