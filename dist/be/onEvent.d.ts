import type { Action, EventFor, KnownEventName, RowAccessor } from '../fe/types.ts';
export type ListenerOptions = Omit<AddEventListenerOptions, 'signal'>;
export type OnEventOptions<A extends any[]> = {
    /** Args passed to the action after the event. Must be JSON-serializable. */
    args?: A;
    /** DOM listener options — object or boolean (like addEventListener). */
    options?: ListenerOptions | boolean;
    /** Row accessor for dynamic item resolution at click time. */
    row?: RowAccessor<any>;
};
export declare function onEvent<E extends Element, N extends KnownEventName | (string & {}), A extends any[] = []>(eventName: N, action: Action<[EventFor<E, N>, ...A]>, config?: {
    args?: A;
    options?: ListenerOptions | boolean;
    row?: never;
}): {
    [K in `data-state-on-${N}`]: string;
};
export declare function onEvent<E extends Element, N extends KnownEventName | (string & {}), T, A extends any[] = []>(eventName: N, action: Action<[EventFor<E, N>, T, ...A]>, config: {
    row: RowAccessor<T>;
    args?: A;
    options?: ListenerOptions | boolean;
}): {
    [K in `data-state-on-${N}`]: string;
};
//# sourceMappingURL=onEvent.d.ts.map