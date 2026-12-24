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
    /** Set the value directly. For computed-updates from the current value, use `.update(fn)`. */
    set(v: T): void;
    /** Compute the new value from the current value + DOM context. */
    update(fn: (ctx: UpdateContext<T>) => T): void;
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
export type DomContext = {
    doc: Document;
    win: Window;
    html: HTMLElement;
    body: HTMLElement;
    el: Element;
};
/** Branded context for changeListener/onChange. Prevents misuse via contravariance. */
export type ChangeContext = DomContext & {
    readonly __isChangeContext: true;
};
/**
 * Context passed to `mountListener` callbacks. Same shape as `EventContext`
 * minus `event` — mount doesn't have an event. Includes:
 * - `args` — extra args from `onMount`'s `{ args }` config
 * - `el`   — the element the `onMount` binding is on
 */
export type MountContext<E extends Element = Element, A extends any[] = unknown[]> = Omit<DomContext, 'el'> & {
    args: A;
    el: E;
};
export type MountListenerSpec = {
    el?: Element;
    args?: unknown[];
};
export type ResolveMountSpecEl<S extends MountListenerSpec> = S extends {
    el: infer E extends Element;
} ? E : Element;
export type ResolveMountSpecArgs<S extends MountListenerSpec> = S extends {
    args: infer A extends unknown[];
} ? A : unknown[];
/** Context passed to `signal.update(fn)` — DomContext + the current signal value. */
export type UpdateContext<T> = DomContext & {
    value: T;
};
/**
 * A reactive field accessor returned by `row('field')` inside `each()`.
 * Signal-like — accepted wherever `Signal<T>` or `Computed<T>` is accepted.
 *
 * `__id` carries the row key + field name: `__row__:<keyValue>:<field>`.
 * The runtime's `wireEach` parses this to subscribe the field's value to the
 * enclosing `each` wrapper's list — updates to the list refresh the field's
 * bindings.
 *
 * Key values should not contain `:` — the runtime parses by the last `:`
 * (field name is always a valid JS identifier, so `:`-free).
 */
export type EachField<V> = {
    readonly __kind: 'eachField';
    readonly __id: string;
    readonly __rowKey: string | number;
    readonly __field: string;
    get(): V;
    subscribe(fn: (v: V) => void): () => void;
};
/**
 * The `row` accessor passed to `each()`'s `render` callback.
 * - `row()` → returns the current item snapshot (for static JSX content)
 * - `row('field')` → returns an `EachField` for reactive binding of that field
 */
export type RowAccessor<T> = {
    (): T;
    <K extends keyof T>(key: K): EachField<T[K]>;
    readonly __kind: 'row';
    readonly __rowKey: string | number;
};
/**
 * Internal — the second argument passed to `eventListener`-wrapped actions at
 * runtime. Do not construct directly — `wireOnEvent` builds this at dispatch
 * time. Users interact via `eventListener` callbacks (which receive an
 * `EventContext`) or via `onEvent`'s config (which controls what ends up in
 * the bag).
 */
export type EventBag<R = unknown, A extends any[] = unknown[]> = {
    /** The row item — set when `onEvent` is configured with `{ row }` */
    row?: R;
    /** Extra args from `onEvent`'s `{ args }` config */
    args: A;
};
/**
 * Context passed to `eventListener` callbacks. Includes DOM globals plus:
 * - `event` — the DOM event (`EventWith<E>` — typed by element type)
 * - `row` — the resolved row item (when `onEvent` has `{ row }`)
 * - `args` — the extra args (from `onEvent`'s `{ args }`)
 * - `el` — the binding element (typed as `E`)
 *
 * One object — no more positional args. Skip fields you don't use via
 * destructuring: `({ row }) => ...` or `({ doc }) => ...` — no `_e` needed
 * when the event itself isn't used.
 */
export type EventContext<E extends Element = Element, R = unknown, A extends any[] = unknown[]> = Omit<DomContext, 'el'> & {
    event: EventWith<E>;
    row: R;
    args: A;
    el: E;
};
/**
 * Generic spec for `eventListener`. Users specify only the fields they care
 * about — the rest default:
 *   eventListener<{ row: Calculation }>(...)
 *   eventListener<{ row: Calculation; el: HTMLButtonElement }>(...)
 *   eventListener<{ el: HTMLButtonElement }>(...)
 *   eventListener<{ args: [string, number] }>(...)
 *   eventListener(() => ...)  — no spec at all
 *
 * Object generic — more verbose than positional but self-documenting. You
 * don't need to place placeholder types for the parts you don't care about
 * (e.g. no `eventListener<Calculation, _>` when there's no row).
 */
export type EventListenerSpec = {
    row?: unknown;
    el?: Element;
    args?: unknown[];
};
export type ResolveSpecEl<S extends EventListenerSpec> = S extends {
    el: infer E extends Element;
} ? E : Element;
export type ResolveSpecRow<S extends EventListenerSpec> = S extends {
    row: infer R;
} ? R : unknown;
export type ResolveSpecArgs<S extends EventListenerSpec> = S extends {
    args: infer A extends unknown[];
} ? A : unknown[];
//# sourceMappingURL=types.d.ts.map