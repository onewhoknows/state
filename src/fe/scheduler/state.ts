// src/fe/scheduler/state.ts

export type ComputedInternal = {
  __kind: 'computed'
  _depth: number
  _peekValue(): any
  _forceRecompute(): void
}

export const state = {
  pendingComputeds: new Set<ComputedInternal>(),
  isFlushing: false,
  /** Resolvers for domSettled() promises waiting for the scheduler to idle. */
  settledResolvers: [] as Array<() => void>,
}
