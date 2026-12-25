import type { Action, EventContext, KnownEventName, EachItemAccessor, ListenerOptions } from '../types.ts';
export declare function onEvent<E extends Element, N extends KnownEventName | (string & {}), A extends Record<string, unknown> = Record<string, unknown>>(eventName: N, action: Action<[EventContext<E, unknown, A>], void>, config?: {
    beArgs?: A;
    options?: ListenerOptions | boolean;
    feEachItem?: never;
}): {
    [K in `data-state-on-${N}`]: string;
};
export declare function onEvent<E extends Element, N extends KnownEventName | (string & {}), T, A extends Record<string, unknown> = Record<string, unknown>>(eventName: N, action: Action<[EventContext<E, T, A>], void>, config: {
    feEachItem: EachItemAccessor<T>;
    beArgs?: A;
    options?: ListenerOptions | boolean;
}): {
    [K in `data-state-on-${N}`]: string;
};
//# sourceMappingURL=onEvent.d.ts.map