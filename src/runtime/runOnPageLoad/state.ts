// src/runtime/runOnPageLoad/state.ts

/**
 * Shared module-level state for the HMR rewire observer. Same pattern as
 * `scheduler/state.ts` — one object consumers read/mutate rather than
 * separate module-scoped variables.
 */
export const state = {
  hmrObserver: null as MutationObserver | null,
}
