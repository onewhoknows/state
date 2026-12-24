import type { Action, EventContext, KnownEventName, RowAccessor, ListenerOptions } from '../types.ts';
export declare function onEvent<E extends Element, N extends KnownEventName | (string & {}), A extends Record<string, unknown> = Record<string, unknown>>(eventName: N, action: Action<[EventContext<E, unknown, A>], void>, config?: {
    args?: A;
    options?: ListenerOptions | boolean;
    row?: never;
}): {
    [K in `data-state-on-${N}`]: string;
};
export declare function onEvent<E extends Element, N extends KnownEventName | (string & {}), T, A extends Record<string, unknown> = Record<string, unknown>>(eventName: N, action: Action<[EventContext<E, T, A>], void>, config: {
    row: RowAccessor<T>;
    args?: A;
    options?: ListenerOptions | boolean;
}): {
    [K in `data-state-on-${N}`]: string;
};
//# sourceMappingURL=onEvent.d.ts.map