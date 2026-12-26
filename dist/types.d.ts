import type { Child } from 'hono/jsx';
export type Signal<T> = {
    readonly __kind: 'signal';
    get(): T;
    /** Set the value directly. For updates derived from the current value, use `.update(fn)`. */
    set(v: T): void;
    /** Compute the new value from the current value + DOM context. */
    update(fn: (ctx: UpdateContext<T>) => T): void;
    subscribe(fn: (v: T) => void): () => void;
    /** Read the value without registering as a computed dependency. */
    untrack(): T;
};
export type Computed<T> = {
    readonly __kind: 'computed';
    get(): T;
    subscribe(fn: (v: T) => void): () => void;
    /** Read the value without registering as a computed dependency. */
    untrack(): T;
};
export type ArrayDelta<T> = {
    kind: 'add';
    index: number;
    item: T;
} | {
    kind: 'remove';
    index: number;
} | {
    kind: 'update';
    index: number;
    item: T;
} | {
    kind: 'move';
    from: number;
    to: number;
} | {
    kind: 'set';
    list: readonly T[];
};
export type ArraySignal<T> = {
    readonly __kind: 'array';
    get(): readonly T[];
    at(index: number): T | undefined;
    find(predicate: (item: T) => boolean): T | undefined;
    findIndex(predicate: (item: T) => boolean): number;
    length(): number;
    push(...items: T[]): void;
    pop(): T | undefined;
    updateAt(index: number, fn: (current: T) => T): void;
    unshift(...items: T[]): void;
    shift(): T | undefined;
    insertAt(index: number, item: T): void;
    removeAt(index: number): void;
    removeWhere(predicate: (item: T) => boolean): void;
    upsert(keyFn: (item: T) => string | number, item: T): void;
    move(from: number, to: number): void;
    set(list: T[]): void;
    subscribe(fn: (list: readonly T[]) => void): () => void;
    subscribeDelta(fn: (delta: ArrayDelta<T>) => void): () => void;
    untrack(): readonly T[];
};
export type ArrState<T> = {
    items: T[];
    listSubscribers: Set<(list: readonly T[]) => void>;
    deltaSubscribers: Set<(delta: ArrayDelta<T>) => void>;
    persistWrite: () => void;
    emit: (delta: ArrayDelta<T>) => void;
    signalRef: {
        current: ArraySignal<T> | undefined;
    };
};
export type Source = Signal<any> | Computed<any> | ArraySignal<any>;
export type StateValue = Signal<any> | Computed<any> | Action<any> | ArraySignal<any>;
export type SignalOptions = {
    localStorage: string;
} | {
    sessionStorage: string;
};
export type Action<A extends any[] = any[], R = void> = {
    readonly __kind: 'action';
    (...args: A): R;
};
export type EventWith<E extends Element> = Event & {
    target: E;
    currentTarget: E;
};
export type KnownEventName = keyof GlobalEventHandlersEventMap;
export type EventFor<E extends Element, N extends string> = N extends KnownEventName ? GlobalEventHandlersEventMap[N] & {
    target: E;
    currentTarget: E;
} : Event & {
    target: E;
    currentTarget: E;
};
export type DomContext = {
    doc: Document;
    win: Window;
    html: HTMLElement;
    body: HTMLElement;
    el: Element;
};
export type UpdateContext<T> = DomContext & {
    readonly __isUpdateContext: true;
    value: T;
};
export type EventContext<E extends Element = Element, R = unknown, A extends Record<string, unknown> = Record<string, unknown>> = Omit<DomContext, 'el'> & {
    readonly __isEventContext: true;
    event: EventWith<E>;
    feEachItem: R;
    beArgs: A;
    el: E;
};
export type MountContext<E extends Element = Element, R = unknown, A extends Record<string, unknown> = Record<string, unknown>> = Omit<DomContext, 'el'> & {
    readonly __isMountContext: true;
    feEachItem: R;
    beArgs: A;
    el: E;
};
export type ChangeContext<E extends Element = Element, R = unknown, A extends Record<string, unknown> = Record<string, unknown>> = Omit<DomContext, 'el'> & {
    readonly __isChangeContext: true;
    feEachItem: R;
    beArgs: A;
    el: E;
};
export type EventListenerSpec = {
    feEachItem?: unknown;
    el?: Element;
    beArgs?: Record<string, unknown>;
};
export type MountListenerSpec = {
    feEachItem?: unknown;
    el?: Element;
    beArgs?: Record<string, unknown>;
};
export type ChangeListenerSpec = {
    feEachItem?: unknown;
    el?: Element;
    beArgs?: Record<string, unknown>;
};
export type ResolveSpecEl<S extends {
    el?: Element;
}> = S extends {
    el: infer E extends Element;
} ? E : Element;
export type ResolveSpecFeEachItem<S extends {
    feEachItem?: unknown;
}> = S extends {
    feEachItem: infer R;
} ? R : unknown;
export type ResolveSpecBeArgs<S extends {
    beArgs?: Record<string, unknown>;
}> = NonNullable<S extends {
    beArgs: infer A;
} ? A : Record<string, unknown>>;
export type EachField<V> = {
    readonly __kind: 'eachField';
    readonly __id: string;
    readonly __eachItemKey: string | number;
    readonly __field: string;
    get(): V;
    subscribe(fn: (v: V) => void): () => void;
    /**
     * Read the value without registering a computed dependency.
     * EachField does not participate in computed tracking — this is an
     * alias of `get()`, present for API symmetry with `Signal`/`Computed`.
     * (EachField reactivity comes from the EachState binding system, not
     * from `computed`'s dependency tracking.)
     */
    untrack(): V;
};
export type EachItemAccessor<T> = {
    (): T;
    <K extends keyof T>(key: K): EachField<T[K]>;
    readonly __kind: 'eachItem';
    readonly __eachItemKey: string | number;
};
export type EachOptions<T> = {
    /** The list signal or computed. Rendered in array order. */
    list: Signal<T[]> | Computed<T[]>;
    /** Field name used to extract unique keys for reconciliation. */
    key: keyof T;
    /**
     * Render one feEachItem. Returns an element or fragment (multiple top-level elements).
     * All top-level elements get `data-each-item="<keyValue>"`.
     */
    render: (feEachItem: EachItemAccessor<T>) => Child;
    /**
     * Wrapper element. Cloned with `data-state-each` + `data-state-key` + children.
     * Must be an element — fragments/text throw at runtime.
     */
    wrapper?: Child;
};
export type ListenerOptions = Omit<AddEventListenerOptions, 'signal'>;
export type OnEventOptions<A extends Record<string, unknown> = Record<string, unknown>> = {
    beArgs?: A;
    options?: ListenerOptions | boolean;
    feEachItem?: EachItemAccessor<any>;
};
export type OnMountOptions<A extends Record<string, unknown> = Record<string, unknown>> = {
    beArgs?: A;
    feEachItem?: EachItemAccessor<any>;
};
export type OnChangeOptions<A extends Record<string, unknown> = Record<string, unknown>> = {
    beArgs?: A;
    feEachItem?: EachItemAccessor<any>;
};
export type FormControl = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
export type ParsedEachField = {
    keyValue: string;
    field: string;
};
export type MoveTargetDirection = 'up' | 'down';
export type MoveTarget = {
    direction: MoveTargetDirection;
} | {
    to: number;
};
export type CreateSignalsOptions = {
    /** Namespace prefix for auto-assigned `__id` values. */
    id?: string;
};
export type StateKind = 'signal' | 'computed' | 'action';
export type StateKey = {
    key: string;
    kind: StateKind;
};
export type CompiledStateFile = {
    filePath: string;
    fileBase: string;
    keys: StateKey[];
};
export type CompileAllOptions = {
    srcDir: string;
    outDir: string;
    exclude?: string[];
};
export type CompileAllResult = {
    files: CompiledStateFile[];
    indexPath: string;
};
export type StatePluginOptions = {
    srcDir?: string;
    outDir?: string;
    exclude?: string[];
};
export type PersistInfo = {
    type: 'localStorage' | 'sessionStorage';
    key: string;
};
export type PersistOptions = {
    localStorage: string;
} | {
    sessionStorage: string;
};
export type PersistEntry = {
    signal: Signal<unknown>;
    initial: unknown;
};
export type EachConfig<T> = {
    /** The list signal or computed. Rendered in array order. */
    list: Signal<T[]> | Computed<T[]>;
    /** Field name used to extract unique keys for reconciliation. */
    key: keyof T;
    /**
     * Render one row. Returns an element or fragment (multiple top-level
     * elements). All top-level elements get `data-each-item="<keyValue>"`.
     */
    render: (row: EachItemAccessor<T>) => Child;
    /**
     * Wrapper element. Cloned with `data-state-each` + `data-state-key` +
     * children (rows + template). If omitted, defaults to `<div />`.
     * Must be an element — fragments/text throw at runtime.
     */
    wrapper?: Child;
};
//# sourceMappingURL=types.d.ts.map