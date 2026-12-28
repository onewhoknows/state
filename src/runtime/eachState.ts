// src/runtime/eachState.ts
//
// WeakMap-backed state registry for each() wrappers. The types live in
// src/types.ts (single source of truth); re-exported here so existing
// call sites can keep importing from './eachState.ts'.

import type { EachState } from '../types.ts'

export type { EachState, EachRecord, EachBinding } from '../types.ts'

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
  // Records are built (in wireEach / wireEachFromArray) before wireTree
  // runs — the invariant guarantees a record exists here for any key
  // that's about to have a binding registered. Missing record → orphaned
  // DOM (shouldn't happen in normal flow); silent no-op.
  const record = state.records.get(keyValue)
  if (!record) return
  record.bindings.push({ field, apply })
}
