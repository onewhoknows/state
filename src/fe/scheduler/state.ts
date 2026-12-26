// src/fe/scheduler/state.ts
//
// Shared module-level state for the scheduler. Kept in one object so each
// consumer can read/mutate without separate imports.

export type ComputedInternal = {
  __kind: 'computed'
  _depth: number
  _peekValue(): any
  _forceRecompute(): void
}

export const state = {
  pendingComputeds: new Set<ComputedInternal>(),
  isFlushing: false,
}
