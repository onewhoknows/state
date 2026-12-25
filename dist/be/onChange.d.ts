import type { Action, ChangeContext, EachItemAccessor } from '../types.ts';
export declare function onChange<E extends Element, A extends Record<string, unknown> = Record<string, unknown>>(listener: Action<[ChangeContext<E, unknown, A>], void>, config?: {
    args?: A;
    row?: never;
}): {
    'data-state-on-change': string;
};
export declare function onChange<E extends Element, T, A extends Record<string, unknown> = Record<string, unknown>>(listener: Action<[ChangeContext<E, T, A>], void>, config: {
    row: EachItemAccessor<T>;
    args?: A;
}): {
    'data-state-on-change': string;
};
//# sourceMappingURL=onChange.d.ts.map