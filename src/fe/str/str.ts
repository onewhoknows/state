// state/src/fe/str/str.ts
//
// String signal factory with text convenience methods. String operations
// (append / prepend / trim) are O(n) in string length — unavoidable given
// JS strings are immutable. `clear()` is O(1).
//
// `trim()` and `clear()` can call `set()` unconditionally: when the value
// is unchanged, `signal.set`'s Object.is dedup suppresses notification.

import type { SignalOptions } from '../../types.ts'
import type { StrSignal } from '../../types.ts'
import { signal } from '../signal.ts'

export function str(initial = '', options?: SignalOptions): StrSignal {
  const sig = signal(initial, options)

  return {
    ...sig,
    append: (s) => sig.set(sig.get() + s),
    prepend: (s) => sig.set(s + sig.get()),
    trim: () => sig.set(sig.get().trim()),
    clear: () => sig.set(''),
  }
}
