import type { Action, EventBag, EventFor, KnownEventName, RowAccessor } from '../fe/types.ts';
export type ListenerOptions = Omit<AddEventListenerOptions, 'signal'>;
export type OnEventOptions<A extends any[]> = {
    args?: A;
    options?: ListenerOptions | boolean;
    row?: RowAccessor<any>;
};
export declare function onEvent<E extends Element, N extends KnownEventName | (string & {}), A extends any[] = unknown[]>(eventName: N, action: Action<[EventFor<E, N>, EventBag<unknown, A>], void>, config?: {
    args?: A;
    options?: ListenerOptions | boolean;
    row?: never;
}): {
    [K in `data-state-on-${N}`]: string;
};
export declare function onEvent<E extends Element, N extends KnownEventName | (string & {}), T, A extends any[] = unknown[]>(eventName: N, action: Action<[EventFor<E, N>, EventBag<T, A>], void>, config: {
    row: RowAccessor<T>;
    args?: A;
    options?: ListenerOptions | boolean;
}): {
    [K in `data-state-on-${N}`]: string;
};
//# sourceMappingURL=onEvent.d.ts.map