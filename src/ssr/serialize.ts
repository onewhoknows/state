// src/ssr/serialize.ts

import { entries } from '../runtime/registry.ts'

export function serializeState(overrides?: Record<string, unknown>): Record<string, unknown> {
  const data: Record<string, unknown> = {}
  for (const [id, value] of entries()) {
    if (value.__kind === 'signal') {
      data[id] = value.get()
    }
  }
  return { ...data, ...overrides }
}

export function stateToJSON(overrides?: Record<string, unknown>): string {
  const json = JSON.stringify(serializeState(overrides))
  return json.replace(/</g, '\\u003c')
}
