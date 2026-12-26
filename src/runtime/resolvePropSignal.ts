// src/runtime/resolvePropSignal.ts
//
// `home.form.foo` → lookup('home.form').prop('foo'). The parent must be an
// object signal. Returns undefined if the id has no dot, the parent isn't an
// object, or the id resolves directly (callers should try lookup() first).

import { lookup } from './registry.ts'
import type { ObjectSignal, PropSignal } from '../types.ts'

export function resolvePropSignal(id: string): PropSignal<unknown> | undefined {
  const lastDot = id.lastIndexOf('.')
  if (lastDot === -1) return undefined

  const parentId = id.slice(0, lastDot)
  const propKey = id.slice(lastDot + 1)
  if (!propKey) return undefined

  const parent = lookup(parentId)
  if (!parent || parent.__kind !== 'object') return undefined

  return (parent as ObjectSignal<object>).prop(propKey as never)
}
