// src/runtime/wireSetAttribute.ts
//
// Handle `data-state-attribute` with a JSON payload:
//   { condition: id, name, value }         — static value
//   { condition: id, name, valueSignal: id } — dynamic value (reads the signal)
//
// When condition is true: setAttribute(name, value). When false: removeAttribute(name).
// For dynamic values: re-reads valueSignal.get() on every condition change
// AND on every valueSignal change (if condition is currently true).

import { lookup } from '../registry.ts'
import type { Signal } from '../../fe/types.ts'

const ATTR_ATTR = 'data-state-attribute'

export function wireSetAttribute(el: Element): void {
  const spec = el.getAttribute(ATTR_ATTR)
  if (!spec) return

  let parsed: unknown
  try {
    parsed = JSON.parse(spec)
  } catch {
    return
  }

  if (!parsed || typeof parsed !== 'object') return
  const obj = parsed as Record<string, unknown>

  const condId = obj.condition
  const name = obj.name
  if (typeof condId !== 'string' || typeof name !== 'string') return

  const cond = lookup(condId)
  if (!cond || (cond.__kind !== 'signal' && cond.__kind !== 'computed')) return

  if (typeof obj.value === 'string') {
    const staticValue = obj.value
    cond.subscribe((flag: boolean) => {
      if (flag) el.setAttribute(name, staticValue)
      else el.removeAttribute(name)
    })
    return
  }

  if (typeof obj.valueSignal === 'string') {
    const valueSig = lookup(obj.valueSignal)
    if (!valueSig || (valueSig.__kind !== 'signal' && valueSig.__kind !== 'computed')) return

    cond.subscribe((flag: boolean) => {
      if (flag) el.setAttribute(name, String(valueSig.get()))
      else el.removeAttribute(name)
    })

    valueSig.subscribe((v: unknown) => {
      if ((cond as Signal<boolean>).get()) {
        el.setAttribute(name, String(v))
      }
    })
  }
}
