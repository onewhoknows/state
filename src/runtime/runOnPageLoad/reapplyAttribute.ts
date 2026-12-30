// src/runtime/runOnPageLoad/reapplyAttribute.ts

import { lookup } from '../registry.ts'
import { isSubscribable } from './isSubscribable.ts'

/**
 * Re-apply `data-state-attribute` — parse the condition/value payload,
 * check the condition signal, and set/remove the named attribute (or set
 * it to the valueSignal's current value for dynamic values).
 *
 * Skips `__each-item__` conditions (per-row bindings are reconciled by
 * `wireEach`). No-op on invalid JSON or non-subscribable sources.
 */
export function reapplyAttribute(el: Element): void {
  const spec = el.getAttribute('data-state-attribute')
  if (!spec) return

  let parsed: unknown
  try {
    parsed = JSON.parse(spec)
  } catch {
    return
  }

  if (
    !parsed ||
    typeof parsed !== 'object' ||
    typeof (parsed as Record<string, unknown>).condition !== 'string' ||
    typeof (parsed as Record<string, unknown>).name !== 'string'
  ) return

  const { condition, name, value, valueSignal } = parsed as {
    condition: string
    name: string
    value?: unknown
    valueSignal?: unknown
  }

  if (condition.startsWith('__each-item__')) return

  const cond = lookup(condition)
  if (!isSubscribable(cond)) return

  if (!cond.get()) {
    el.removeAttribute(name)
    return
  }

  let attrValue = ''
  if (typeof value === 'string') {
    attrValue = value
  } else if (typeof valueSignal === 'string') {
    const vs = lookup(valueSignal)
    if (isSubscribable(vs)) attrValue = String(vs.get())
  }
  el.setAttribute(name, attrValue)
}
