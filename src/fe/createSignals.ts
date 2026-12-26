// src/fe/createSignals.ts

import { register } from '../runtime/registry.ts'
import type { CreateSignalsOptions, Source } from '../types.ts'
import { getSubscribers } from './subscribers/getSubscribers.ts'
import type { Sub } from './subscribers/subscribersMap.ts'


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

          if (kind === 'signal' || kind === 'computed' || kind === 'object') {
            const subs = getSubscribers(val as Source)
            // Signal → Array backend; computed/object → Set backend.
            // Cast away `readonly` — both backings are mutable at runtime.
            if (Array.isArray(subs)) {
              ; (subs as Sub[]).length = 0
            } else {
              ; (subs as Set<Sub>).clear()
            }
          }
        }
      }
    },
  }
}
