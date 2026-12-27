// src/runtime/eachState.ts
//
// Internal state for each() wrappers — stored in a WeakMap keyed by the
// wrapper element. Not part of the public API. Used by wireEach (the diff
// engine) and by wireText / wireSetAttribute / wireModel (to register field
// bindings when they see a `__each-item__:` prefixed id).

export type EachBinding = {
  field: string
  apply: (value: unknown) => void
}

export type EachState = {
  /** List signal id — looked up fresh via `lookup()` on every diff (HMR-safe) */
  listId: string
  /** Key field name (e.g. `'id'`) */
  keyField: string
  /** Template element for cloning new children */
  template: HTMLTemplateElement | null
  /** keyValue → top-level child elements */
  children: Map<string, Element[]>
  /* array delta path only — keyValue at each index */
  childrenOrder?: string[]
  /** keyValue → bindings registered by bindings inside the child */
  bindings: Map<string, EachBinding[]>
  /** keyValue → last-seen item reference (for change detection) */
  lastItems: Map<string, unknown>
  /** Unsubscribe from the list signal — called when this wrapper is removed */
  cleanup?: () => void
  /** Key → current item map — populated by wireEach for O(1) onEvent child resolution. */
  itemsByKey?: Map<string, unknown>
}

const STATES = new WeakMap<Element, EachState>()

export function setEachState(wrapper: Element, state: EachState): void {
  STATES.set(wrapper, state)
}

export function getEachState(wrapper: Element): EachState | undefined {
  return STATES.get(wrapper)
}

export function registerEachBinding(
  state: EachState,
  keyValue: string,
  field: string,
  apply: (value: unknown) => void,
): void {
  let list = state.bindings.get(keyValue)
  if (!list) {
    list = []
    state.bindings.set(keyValue, list)
  }
  list.push({ field, apply })
}
