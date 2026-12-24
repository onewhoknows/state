// src/fe/helpers/assign.ts
//
// Shallow-merge a partial into an object signal. If no property in `partial`
// actually differs from the current value, the signal is not notified.

import type { Signal } from '../../types.ts'

export function assign<T extends object>(
  sig: Signal<T>,
  partial: Partial<T>,
): void {
  sig.update(({ value }) => {
    let changed = false
    for (const [key, val] of Object.entries(partial)) {
      if (!Object.is((value as Record<string, unknown>)[key], val)) {
        changed = true
        break
      }
    }
    if (!changed) return value
    return { ...value, ...partial } as T
  })
}
