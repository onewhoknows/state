// src/fe/createSignals.ts
//
// Factory helper for creating fresh sets of signals. Addresses the
// module-level state problem: instead of `export const count = signal(0)`
// (shared across all tests and requests), export a factory:
//
//   // counter.state.ts
//   export const createCounter = () => createSignals(() => {
//     const count = signal(0)
//     const doubled = computed(() => count.get() * 2)
//     return { count, doubled }
//   })
//
//   // counter.state.test.ts
//   const { count, doubled } = createCounter()  // fresh per test
//
// Optional `id` namespace: if provided, every signal/computed/action in the
// result gets an auto-assigned `__id` of `${id}.${key}` and is registered in
// the global registry — making the fresh set usable with `wireElement`,
// `lookup`, the compiled proxy, etc. Without `id`, the signals are private
// to the caller (for tests / services).
//
// `dispose()` clears subscribers on all signals/computeds — call in
// `afterEach` when the signals are subscribed to something long-lived.

import { getSubscribers } from './subscribers.ts'
import { register } from '../runtime/registry.ts'
import type { Source } from '../types.ts'

export type CreateSignalsOptions = {
  /** Namespace prefix for auto-assigned `__id` values. When set, signals are registered globally. */
  id?: string
}

export function createSignals<T extends Record<string, unknown>>(
  factory: () => T,
  options?: CreateSignalsOptions,
): T & { dispose: () => void } {
  const result = factory()

  if (options?.id) {
    const prefix = options.id
    for (const [key, val] of Object.entries(result)) {
      if (val && (typeof val === 'object' || typeof val === 'function') && '__kind' in val) {
        Object.assign(val, { __id: `${prefix}.${key}` })
      }
    }
    register(result as Record<string, never>)
  }

  return {
    ...result,
    dispose: () => {
      for (const val of Object.values(result)) {
        if (val && (typeof val === 'object' || typeof val === 'function') && '__kind' in val) {
          const kind = (val as { __kind: unknown }).__kind
          if (kind === 'signal' || kind === 'computed') {
            const subs = getSubscribers(val as Source) as unknown as Set<unknown>
            subs.clear()
          }
        }
      }
    },
  }
}
