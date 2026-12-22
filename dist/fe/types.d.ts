/**
 * A reactive value container.
 *
 * - `get()` returns the current value (and registers a dependency if a
 *   `computed` is currently evaluating)
 * - `set(v)` assigns a new value (or calls the updater with the current one)
 * - `subscribe(fn)` registers a listener called on every change; `fn` is
 *   called immediately with the current value so subscribers get the initial
 *   render for free
 */
export type Signal<T> = {
    readonly __kind: 'signal';
    get(): T;
    set(v: T | ((prev: T) => T)): void;
    subscribe(fn: (v: T) => void): () => void;
    /** Read the value without registering as a computed dependency. */
    untrack(): T;
};
/**
 * A lazily-computed, cached derivative of one or more signals.
 *
 * - Dependencies are tracked **once** on first `get()` — no per-read tracking
 * - The cached value is invalidated when any dependency changes
 * - Subscribers are notified only if the recomputed value actually differs
 *   (`Object.is`), avoiding spurious DOM writes
 */
export type Computed<T> = {
    readonly __kind: 'computed';
    get(): T;
    subscribe(fn: (v: T) => void): () => void;
    /** Read the value without registering as a computed dependency. */
    untrack(): T;
};
/**
 * A named piece of client-side behavior.
 *
 * `R` defaults to `void` — the common case for event handlers. Actions that
 * return a value (e.g. `action(async (x) => x)` → `Promise<number>`) still
 * flow through: TypeScript infers `R` from the wrapped function, so
 * `Action<A>` means "returns void" and `Action<A, R>` means "returns R".
 *
 * Contravariance is what makes `onInput(home.setNum1)` work and
 * `onClick(home.setNum1)` fail — `setNum1` requires `EventWith<HTMLInputElement>`,
 * `onClick` provides `EventWith<HTMLElement>`, and contravariance rejects it.
 */
export type Action<A extends any[] = any[], R = void> = {
    readonly __kind: 'action';
    (...args: A): R;
};
/** What `computed` tracks: a signal OR another computed. */
export type Source = Signal<any> | Computed<any>;
/**
 * Contract for actions that respond to DOM events. Narrows BOTH `target` and
 * `currentTarget` to `E` — the element the event fired on / the element the
 * listener is attached to. The BE binding layer (`onInput`, `onClick`, …) uses
 * contravariance to refuse mismatched actions: a handler that requires
 * `EventWith<HTMLInputElement>` cannot be attached to an element that only
 * emits `EventWith<HTMLElement>`.
 *
 * In the intersection, `currentTarget: E` overrides `Event`'s
 * `currentTarget: EventTarget | null`. Since `E extends Element extends
 * EventTarget`, `(EventTarget | null) & E = E`.
 */
export type EventWith<E extends Element> = Event & {
    target: E;
    currentTarget: E;
};
/**
 * The set of event names `addEventListener` knows about via the DOM lib.
 * Event names outside this union still work — they fall back to `Event` as
 * the payload type, matching `addEventListener`'s own overload behaviour.
 */
export type KnownEventName = keyof GlobalEventHandlersEventMap;
/**
 * The event type `action` receives for event name `N` firing on element `E`.
 * For known DOM events, this is `GlobalEventHandlersEventMap[N]` intersected
 * with `{ target: E; currentTarget: E }` — `click` gives `MouseEvent & …`,
 * `keydown` gives `KeyboardEvent & …`.
 *
 * For custom/unlisted event names, falls back to `Event & { target: E; currentTarget: E }`
 * — the same shape as `EventWith<E>`.
 */
export type EventFor<E extends Element, N extends string> = N extends KnownEventName ? GlobalEventHandlersEventMap[N] & {
    target: E;
    currentTarget: E;
} : Event & {
    target: E;
    currentTarget: E;
};
/**
 * Options for `signal(initial, options)`.
 * - `{ localStorage: 'key' }` — persist across reloads and sessions
 * - `{ sessionStorage: 'key' }` — persist across reloads within the same tab
 */
export type SignalOptions = {
    localStorage: string;
} | {
    sessionStorage: string;
};
/**
 * The DOM context passed to mount listeners and onChange callbacks.
 * `el` is the element the onMount binding is on (for mount listeners) or
 * `document.documentElement` (for onChange, where there's no specific element).
 */
export type DomContext = {
    doc: Document;
    win: Window;
    html: HTMLElement;
    body: HTMLElement;
    el: Element;
};
//# sourceMappingURL=types.d.ts.map