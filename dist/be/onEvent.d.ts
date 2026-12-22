import type { Action, EventFor, KnownEventName } from '../fe/types.ts';
export type ListenerOptions = Omit<AddEventListenerOptions, 'signal'>;
export type OnEventOptions<A extends any[]> = {
    /** Args passed to the action after the event. Must be JSON-serializable. */
    args?: A;
    /** DOM listener options — object or boolean (like addEventListener). */
    options?: ListenerOptions | boolean;
};
export declare function onEvent<E extends Element, N extends KnownEventName | (string & {}), A extends any[] = []>(eventName: N, action: Action<[EventFor<E, N>, ...A]>, config?: OnEventOptions<A>): {
    [K in `data-state-on-${N}`]: string;
};
//# sourceMappingURL=onEvent.d.ts.map