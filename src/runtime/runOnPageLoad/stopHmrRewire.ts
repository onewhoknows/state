// src/runtime/runOnPageLoad/stopHmrRewire.ts

import { state } from './state.ts'

/**
 * Disconnect the HMR rewire observer. Primarily for tests — production
 * doesn't call this (the observer lives for the page lifetime).
 */
export function stopHmrRewire(): void {
  state.hmrObserver?.disconnect()
  state.hmrObserver = null
}
