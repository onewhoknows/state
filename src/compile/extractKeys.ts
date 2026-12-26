// src/compile/extractKeys.ts

import { isStateValue } from '../fe/isStateValue.ts'
import type { StateKey, StateKind } from '../types.ts'

const STATE_KINDS: ReadonlySet<string> = new Set([
  'signal',
  'computed',
  'action',
  'object',
  'array',
])

export function extractKeys(mod: Record<string, unknown>): StateKey[] {
  const keys: StateKey[] = []

  for (const [key, val] of Object.entries(mod)) {
    if (isStateValue(val) && '__kind' in val) {
      const kind = (val as { __kind: unknown }).__kind
      if (typeof kind === 'string' && STATE_KINDS.has(kind)) {
        keys.push({ key, kind: kind as StateKind })
      }
    }
  }

  return keys
}
