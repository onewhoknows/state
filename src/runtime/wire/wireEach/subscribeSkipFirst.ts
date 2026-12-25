// src/runtime/wire/wireEach/subscribeSkipFirst.ts
//
// Subscribe to a signal but skip the initial synchronous fire. Signal.subscribe
// invokes the callback immediately with the current value — callers that
// already have the SSR-correct DOM state don't want to react to that
// "initial value" notification since it represents what's already in the DOM.
//
// Returns the unsubscribe function from the underlying subscribe.

import type { Signal } from '../../../types.ts'

export function subscribeSkipFirst<T>(
  signal: Signal<T>,
  callback: (v: T) => void,
): () => void {
  let isFirst = true
  return signal.subscribe((v) => {
    if (isFirst) {
      isFirst = false
      return
    }
    callback(v)
  })
}
