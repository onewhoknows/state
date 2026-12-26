// src/runtime/resolveSource.ts
//
// Resolve a data-state-* id to a readable source. Tries the registry first
// (signals, computeds, arrays, objects). Falls back to prop-signal resolution
// (`home.form.foo` → obj('home.form').prop('foo')). Actions are not returned
// here — wireOnEvent/wireOnMount/wireOnChange use lookup() directly.

import { lookup } from './registry.ts'
import { resolvePropSignal } from './resolvePropSignal.ts'
import type { Source } from '../types.ts'

export function resolveSource(id: string): Source | undefined {
  const direct = lookup(id)
  if (direct) {
    const kind = direct.__kind
    if (kind === 'signal' || kind === 'computed' || kind === 'array' || kind === 'object') {
      return direct as Source
    }
    return undefined
  }
  return resolvePropSignal(id)
}
