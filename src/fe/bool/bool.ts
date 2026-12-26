// state/src/fe/bool/bool.ts
//
// Boolean signal factory with `flip()` convenience. Delegates everything
// else to the base `signal()` — no state duplication, so persistence and
// dependency tracking work identically to a plain signal.
//
// Persistence: options are passed straight through to `signal()`. If
// `signal()` doesn't yet accept SignalOptions, the factory still works but
// persistence is a no-op until it does.

import type { SignalOptions } from '../../types.ts'
import type { BoolSignal } from '../../types.ts'
import { signal } from '../signal.ts'

export function bool(initial = false, options?: SignalOptions): BoolSignal {
  const sig = signal(initial, options)
  return {
    ...sig,
    flip: () => sig.set(!sig.get()),
  }
}
