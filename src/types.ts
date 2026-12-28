// src/types.ts
//
// Single source of truth for @onewhoknows/state public types.
// Bucket index files (fe/index.ts, be/index.ts, compile/index.ts, …) re-export
// the subset each subpath exposes.
//
// Naming conventions:
//   Options — config object passed as the last argument to a call
//   Spec    — generic type-parameter shape for listener typing
//   Context — props passed to a listener callback
//   Args    — action payload field inside options/context (never a type name)
//   Target  — discriminated-union movement target

import type { Child } from 'hono/jsx'


// ─── Signals ─────────────────────────────────────────────────────────

export type Signal<T> = {
  readonly __kind: 'signal'
  get(): T
  /** Set the value directly. For updates derived from the current value, use `.update(fn)`. */
  set(v: T): void
  /** Compute the new value from the current value + DOM context. */
  update(fn: (ctx: UpdateContext<T>) => T): void
  subscribe(fn: (v: T) => void): () => void
  /** Read the value without registering as a computed dependency. */
  untrack(): T
}


export type Computed<T> = {
  readonly __kind: 'computed'
  get(): T
  subscribe(fn: (v: T) => void): () => void
  /** Read the value without registering as a computed dependency. */
  untrack(): T
}


export type ArrayDelta<T> =
  | { kind: 'add'; index: number; item: T }
  | { kind: 'remove'; index: number }
  | { kind: 'update'; index: number; item: T }
  | { kind: 'move'; from: number; to: number }
  | { kind: 'set'; list: readonly T[] }


export type ArraySignal<T> = {
  readonly __kind: 'array'
  get(): readonly T[]
  at(index: number): T | undefined
  find(predicate: (item: T) => boolean): T | undefined
  findIndex(predicate: (item: T) => boolean): number
  length(): number

  push(...items: T[]): void
  pop(): T | undefined
  updateAt(index: number, fn: (current: T) => T): void
  unshift(...items: T[]): void
  shift(): T | undefined
  insertAt(index: number, item: T): void
  removeAt(index: number): void
  removeWhere(predicate: (item: T) => boolean): void
  upsert(keyFn: (item: T) => string | number, item: T): void
  move(from: number, to: number): void
  moveUp(subject: MoveSubject, by?: number): void
  moveDown(subject: MoveSubject, by?: number): void
  set(list: T[]): void

  subscribe(fn: (list: readonly T[]) => void): () => void
  subscribeDelta(fn: (delta: ArrayDelta<T>) => void): () => void
  untrack(): readonly T[]
}


export type ArrState<T> = {
  items: T[]
  listSubscribers: Set<(list: readonly T[]) => void>
  deltaSubscribers: Set<(delta: ArrayDelta<T>) => void>
  persistWrite: () => void
  emit: (delta: ArrayDelta<T>) => void
  signalRef: { current: ArraySignal<T> | undefined }
}


export type ObjDelta<T extends object> =
  | { kind: 'prop'; key: keyof T; value: T[keyof T] }
  | { kind: 'set'; obj: Readonly<T> }


export type PropSignal<T> = {
  readonly __kind: 'propSignal'
  readonly __id: string
  get(): T
  set(v: T): void
  subscribe(fn: (v: T) => void): () => void
  untrack(): T
}


export type ObjectSignal<T extends object> = {
  readonly __kind: 'object'
  /** Live reference — mutated in place by setProp/assign/set. */
  get(): Readonly<T>
  /** O(1) direct write + one `prop` delta. No-op if Object.is equal. */
  setProp<K extends keyof T>(key: K, value: T[K]): void
  /** Per-key diff, early-exit if nothing changed, one `prop` delta per changed key. */
  assign(partial: Partial<T>): void
  /** Compute a partial from the current value, then apply via assign. */
  assignWith(fn: (current: Readonly<T>) => Partial<T>): void
  /** Full-replace fallback — replaces all keys, emits a `set` delta. */
  set(newObj: T): void
  /** Whole-object subscribers — fire on any delta (non-surgical). */
  subscribe(fn: (obj: Readonly<T>) => void): () => void
  /** Delta subscribers — receive the ObjDelta that fired. */
  subscribeDelta(fn: (delta: ObjDelta<T>) => void): () => void
  /** Per-property signal — fires ONLY when `key` changes. */
  prop<K extends keyof T>(key: K): PropSignal<T[K]>
  /** Read the live reference without registering as a computed dependency. */
  untrack(): Readonly<T>
}


export type ObjState<T extends object> = {
  obj: T
  objSubscribers: Set<(obj: Readonly<T>) => void>
  deltaSubscribers: Set<(delta: ObjDelta<T>) => void>
  propSubscribers: Map<keyof T, Set<(value: any) => void>>
  propSignals: Map<keyof T, PropSignal<any>>
  persistWrite: () => void
  emit: (delta: ObjDelta<T>) => void
  signalRef: { current: ObjectSignal<T> | undefined }
}


export type BoolSignal = Signal<boolean> & {
  /** Toggle the boolean value. */
  flip(): void
}


export type NumSignal = Signal<number> & {
  /** Increment by 1. */
  inc(): void
  /** Decrement by 1. */
  dec(): void
  /** Add `n`. */
  add(n: number): void
  /** Subtract `n`. */
  sub(n: number): void
  /**
   * Clamp the current value into [min, max]. No-op if already in range —
   * the underlying `set()` deduplicates via Object.is before notifying.
   */
  clamp(min: number, max: number): void
}


export type StrSignal = Signal<string> & {
  /** Concatenate `s` to the end. O(n) in string length. */
  append(s: string): void
  /** Concatenate `s` to the start. O(n) in string length. */
  prepend(s: string): void
  /** Trim leading/trailing whitespace. No-op if already trimmed. */
  trim(): void
  /** Set to empty string. No-op if already empty. */
  clear(): void
}


export type Source =
  | Signal<any>
  | Computed<any>
  | ArraySignal<any>
  | ObjectSignal<any>
  | PropSignal<any>


export type StateValue =
  | Signal<any>
  | Computed<any>
  | Action<any>
  | ArraySignal<any>
  | ObjectSignal<any>
  | PropSignal<any>


export type SignalOptions =
  | { localStorage: string }
  | { sessionStorage: string }


// ─── Actions ─────────────────────────────────────────────────────────

export type Action<A extends any[] = any[], R = void> = {
  readonly __kind: 'action'
  (...args: A): R
}


// ─── Events ──────────────────────────────────────────────────────────

export type EventWith<E extends Element> = Event & {
  target: E
  currentTarget: E
}

export type KnownEventName = keyof GlobalEventHandlersEventMap

export type EventFor<E extends Element, N extends string> =
  N extends KnownEventName
  ? GlobalEventHandlersEventMap[N] & { target: E; currentTarget: E }
  : Event & { target: E; currentTarget: E }


// ─── Contexts ────────────────────────────────────────────────────────

export type DomContext = {
  doc: Document
  win: Window
  html: HTMLElement
  body: HTMLElement
  el: Element
}

export type UpdateContext<T> = DomContext & {
  readonly __isUpdateContext: true
  value: T
}

export type EventContext<
  E extends Element = Element,
  R = unknown,
  A extends Record<string, unknown> = Record<string, unknown>,
> = Omit<DomContext, 'el'> & {
  readonly __isEventContext: true
  event: EventWith<E>
  feEachItem: R
  beArgs: A
  el: E
}

export type MountContext<
  E extends Element = Element,
  R = unknown,
  A extends Record<string, unknown> = Record<string, unknown>,
> = Omit<DomContext, 'el'> & {
  readonly __isMountContext: true
  feEachItem: R
  beArgs: A
  el: E
}

export type ChangeContext<
  E extends Element = Element,
  R = unknown,
  A extends Record<string, unknown> = Record<string, unknown>,
> = Omit<DomContext, 'el'> & {
  readonly __isChangeContext: true
  feEachItem: R
  beArgs: A
  el: E
}


// ─── Listener specs ──────────────────────────────────────────────────

export type EventListenerSpec = {
  feEachItem?: unknown
  el?: Element
  beArgs?: Record<string, unknown>
}

export type MountListenerSpec = {
  feEachItem?: unknown
  el?: Element
  beArgs?: Record<string, unknown>
}

export type ChangeListenerSpec = {
  feEachItem?: unknown
  el?: Element
  beArgs?: Record<string, unknown>
}

export type ResolveSpecEl<S extends { el?: Element }> =
  S extends { el: infer E extends Element } ? E : Element

export type ResolveSpecFeEachItem<S extends { feEachItem?: unknown }> =
  S extends { feEachItem: infer T }
  ? T extends { readonly __kind: 'feEachItem' }
  ? T
  : EachItemAccessor<T>
  : unknown

export type ResolveSpecBeArgs<S extends { beArgs?: Record<string, unknown> }> =
  NonNullable<S extends { beArgs: infer A } ? A : Record<string, unknown>>


// ─── Each ────────────────────────────────────────────────────────────

export type EachField<V> = {
  readonly __kind: 'eachField'
  readonly __id: string
  readonly __eachItemKey: string | number
  /** 0-based child index in the enclosing list. `-1` for template children. */
  readonly __index: number
  readonly __field: string
  get(): V
  subscribe(fn: (v: V) => void): () => void
  /**
   * Read the value without registering a computed dependency.
   * EachField does not participate in computed tracking — this is an
   * alias of `get()`, present for API symmetry with `Signal`/`Computed`.
   * (EachField reactivity comes from the EachState binding system, not
   * from `computed`'s dependency tracking.)
   */
  untrack(): V
}

export type EachItemAccessor<T> = {
  (): T
  <K extends keyof T>(key: K): EachField<T[K]>
  readonly __kind: 'feEachItem'
  readonly __eachItemKey: string | number
  /** 0-based child index in the enclosing list. `-1` for template children */
  readonly __index: number
}

export type EachOptions<T> = {
  /** The list signal, computed, or array signal. Rendered in array order. */
  list: Signal<T[]> | Computed<T[]> | ArraySignal<T>
  /** Field name used to extract unique keys for reconciliation. */
  key: keyof T
  /**
   * Render one feEachItem. Returns an element or fragment (multiple top-level elements).
   * All top-level elements get `data-each-item="<keyValue>"`.
   */
  render: (feEachItem: EachItemAccessor<T>) => Child
  /**
   * Wrapper element. Cloned with `data-state-each` + `data-state-key` + children.
   * Must be an element — fragments/text throw at runtime.
   */
  wrapper?: Child
}


// ─── BE binding options ──────────────────────────────────────────────

export type ListenerOptions = Omit<AddEventListenerOptions, 'signal'>

export type OnEventOptions<A extends Record<string, unknown> = Record<string, unknown>> = {
  beArgs?: A
  options?: ListenerOptions | boolean
  feEachItem?: EachItemAccessor<any>
}

export type OnMountOptions<A extends Record<string, unknown> = Record<string, unknown>> = {
  beArgs?: A
  feEachItem?: EachItemAccessor<any>
}

export type OnChangeOptions<A extends Record<string, unknown> = Record<string, unknown>> = {
  beArgs?: A
  feEachItem?: EachItemAccessor<any>
}

export type FormControl = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement

export type ParsedEachField = {
  keyValue: string
  field: string
}

export type MoveSubject = number | { readonly __index: number }


// ─── CreateSignals ───────────────────────────────────────────────────

export type CreateSignalsOptions = {
  /** Namespace prefix for auto-assigned `__id` values. */
  id?: string
}


// ─── Compile ─────────────────────────────────────────────────────────

export type StateKind = 'signal' | 'computed' | 'action' | 'object' | 'array'

export type StateKey = {
  key: string
  kind: StateKind
}

export type CompiledStateFile = {
  filePath: string
  fileBase: string
  keys: StateKey[]
}

export type CompileAllOptions = {
  srcDir: string
  outDir: string
  exclude?: string[]
}

export type CompileAllResult = {
  files: CompiledStateFile[]
  indexPath: string
}


// ─── Vite plugin ─────────────────────────────────────────────────────

export type StatePluginOptions = {
  srcDir?: string
  outDir?: string
  exclude?: string[]
}


// ─── Persist ─────────────────────────────────────────────────────────


export type PersistInfo = {
  type: 'localStorage' | 'sessionStorage'
  key: string
}

export type PersistOptions =
  | { localStorage: string }
  | { sessionStorage: string }

export type PersistEntry = {
  signal: Signal<unknown>
  initial: unknown
}


// ─── Each ────────────────────────────────────────────────────────────

export type EachConfig<T> = {
  /** The list signal, computed, or array signal. Rendered in array order. */
  list: Signal<T[]> | Computed<T[]> | ArraySignal<T>
  /** Field name used to extract unique keys for reconciliation. */
  key: keyof T
  /**
   * Render one feEachItem. Returns an element or fragment (multiple top-level
   * elements). All top-level elements get `data-each-item="<keyValue>"`.
   */
  render: (feEachItem: EachItemAccessor<T>) => Child
  /**
   * Wrapper element. Cloned with `data-state-each` + `data-state-key` +
   * children (feEachItems + template). If omitted, defaults to `<div />`.
   * Must be an element — fragments/text throw at runtime.
   */
  wrapper?: Child
}

// ─── Each — internal state ──────────────────────────────────────────
//
// Internal per-wrapper state (not part of the public API). Stored in a
// WeakMap keyed by the wrapper element — see src/runtime/eachState.ts.
// The 5 parallel maps of the pre-consolidation design (children, bindings,
// lastItems, itemsByKey, indexByKey) are now one `records` map where each
// entry carries item + index + elements + bindings together.

export type EachBinding = {
  field: string
  apply: (value: unknown) => void
}

export type EachRecord = {
  /** Current item reference — for change detection + O(1) resolution. */
  item: unknown
  /** 0-based position in the enclosing list. -1 until primed. */
  index: number
  /** Top-level child elements for this key (1 for singleton, N for fragment). */
  elements: Element[]
  /** Bindings registered by descendants of this row. */
  bindings: EachBinding[]
}

export type EachState = {
  /** List signal id — looked up fresh via `lookup()` on every diff (HMR-safe). */
  listId: string
  /** Key field name (e.g. `'id'`). */
  keyField: string
  /** Template element for cloning new children. */
  template: HTMLTemplateElement | null
  /** keyValue → record (item, index, elements, bindings). */
  records: Map<string, EachRecord>
  /** Array delta path only — keyValue at each index. */
  childrenOrder?: string[]
  /** Unsubscribe from the list signal — called when this wrapper is removed. */
  cleanup?: () => void
}


// ─── Testing ─────────────────────────────────────────────────────────
//
// Public types for @onewhoknows/state/testing. Serialized payload shapes
// for data-state-* attributes plus the vnode/element union that all
// getters and traversal helpers accept.

/** Parsed payload for `data-state-on-<event>` attributes. */
export type OnEventPayload = {
  id: string
  beArgs: Record<string, unknown>
  options?: ListenerOptions
  feEachItem?: true
}

/** Parsed payload for `data-state-on-change` attributes. */
export type OnChangePayload = {
  id: string
  beArgs?: Record<string, unknown>
  feEachItem?: true
}

/** Parsed payload for `data-state-on-mount` attributes. */
export type OnMountPayload = {
  id: string
  beArgs: Record<string, unknown>
  feEachItem?: true
}

/** Parsed payload for `data-state-attribute` attributes. */
export type SetAttributePayload = {
  condition: string
  name: string
  value?: string
  valueSignal?: string
}

/** Parsed each-wrapper config from `data-state-each` + `data-state-key`. */
export type EachConfigPayload = {
  list: string
  key: string
}

/**
 * A hono/jsx vnode — the shape `find`, `findAll`, and the attribute getters
 * traverse. Structurally what `hono/jsx` produces; not a class.
 */
export type Vnode = {
  readonly tag: string | symbol | Function
  readonly props: Record<string, unknown>
  readonly children: Child
}

/** Either a hono/jsx vnode or a DOM Element — input to all attribute getters. */
export type StateNode = Vnode | Element

/** Parsed CSS-lite selector for `find` / `findAll`. */
export type ParsedSelector = {
  tag?: string
  className?: string
  id?: string
  /** Attribute name to check presence for. */
  attr?: string
  /**
   * When present, the attribute's value must equal this string.
   * Absent → presence-only check (via `attr`).
   * Parsed from `[attr="value"]`, `[attr='value']`, or `[attr=value]`.
   */
  attrValue?: string
}

/** Structural shape of asymmetric matchers (`expect.objectContaining`, etc.). */
export type AsymmetricMatcher = {
  asymmetricMatch: (other: unknown) => boolean
}

/** Return value of `renderToDom` — the wired DOM plus a cleanup callback. */
export type RenderedDom = {
  root: Element
  cleanup: () => void
}

/**
 * A state-only snapshot of a vnode tree. Only `tag`, `props` (filtered to
 * `data-state-*` and `data-each-*` attributes), and `children` survive.
 * Text, class, id, style, aria, and every other prop are stripped.
 *
 * The result is a plain object graph — safe for `toMatchSnapshot()`,
 * `toMatchInlineSnapshot()`, `toEqual()`, and JSON serialization.
 */
export type StateSnapshotNode = {
  tag: string
  props: Record<string, string>
  children: StateSnapshotNode[]
}

/**
 * Any state primitive with a stable ID. Base type for type-safe test
 * assertions — pass the compiled signal/computed/action directly instead
 * of its string ID.
 *
 * The compiled barrel adds `& { readonly __id: "calculator.sum" }` to
 * every export, so `calculator.sum` has type `StateRef` and TypeScript
 * checks the property access at compile time.
 */
export type StateRef = { readonly __id: string }

/**
 * An action reference — a function tagged `__kind: 'action'` with a
 * string `__id`. Structurally distinguished from a `StateRef` by the
 * `__kind` field, so matchers can tell action refs from signal refs.
 */
export type ActionRef = {
  readonly __kind: 'action'
  readonly __id: string
}

/**
 * Payload expectation types — mirror the runtime payloads but swap string
 * IDs for their type-safe ref equivalents. Every payload's `id` field
 * takes an `ActionRef` — pass `calculator.removeCalculation` directly.
 */
export type OnEventPayloadExpected = {
  id?: ActionRef
  beArgs?: Record<string, unknown> | AsymmetricMatcher
  options?: ListenerOptions | boolean | AsymmetricMatcher
  feEachItem?: true | AsymmetricMatcher
}

export type OnChangePayloadExpected = {
  id?: ActionRef
  beArgs?: Record<string, unknown> | AsymmetricMatcher
  feEachItem?: true | AsymmetricMatcher
}

export type OnMountPayloadExpected = {
  id?: ActionRef
  beArgs?: Record<string, unknown> | AsymmetricMatcher
  feEachItem?: true | AsymmetricMatcher
}

export type SetAttributePayloadExpected = {
  condition?: StateRef
  name?: string | AsymmetricMatcher
  value?: string | AsymmetricMatcher
  valueSignal?: StateRef
}

export type EachConfigExpected = {
  list: StateRef
  key: string
}
