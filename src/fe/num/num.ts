// state/src/fe/num/num.ts
//
// Number signal factory with arithmetic convenience methods. All methods
// delegate to get()/set() on the underlying signal — O(1) per call,
// O(subs) per notification.
//
// `clamp(min, max)` sets the value only when out of range; when already
// in range, the value written equals the current value and `signal.set`'s
// Object.is check suppresses notification entirely.

import type { SignalOptions } from '../../types.ts'
import type { NumSignal } from '../../types.ts'
import { signal } from '../signal.ts'

export function num(initial = 0, options?: SignalOptions): NumSignal {
  const sig = signal(initial, options)

  return {
    ...sig,
    inc: () => sig.set(sig.get() + 1),
    dec: () => sig.set(sig.get() - 1),
    add: (n) => sig.set(sig.get() + n),
    sub: (n) => sig.set(sig.get() - n),
    clamp: (min, max) => sig.set(Math.max(min, Math.min(max, sig.get()))),
  }
}
