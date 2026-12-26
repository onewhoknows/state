// src/runtime/wire/wireSetAttribute.ts

import type { Signal } from '../../types.ts'
import { parseEachFieldId } from '../../be/parseEachFieldId.ts'
import { getEachState, registerEachBinding } from '../eachState.ts'
import { resolveSource } from '../resolveSource.ts'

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

  // Static value path
  if (typeof obj.value === 'string') {
    const staticValue = obj.value

    const condParsed = parseEachFieldId(condId)
    if (condParsed) {
      const wrapper = el.closest('[data-state-each]')
      if (!wrapper) return
      const state = getEachState(wrapper)
      if (!state) return

      registerEachBinding(state, condParsed.keyValue, condParsed.field, (value) => {
        if (value) el.setAttribute(name, staticValue)
        else el.removeAttribute(name)
      })
      return
    }

    const cond = resolveSource(condId)
    if (!cond) return
    if (cond.__kind !== 'signal' && cond.__kind !== 'computed' && cond.__kind !== 'propSignal') return

    const elRef = new WeakRef(el)
    let unsub: (() => void) | null = null
    const callback = (flag: unknown): void => {
      const derefed = elRef.deref()
      if (!derefed) {
        unsub?.()
        return
      }
      if (flag) derefed.setAttribute(name, staticValue)
      else derefed.removeAttribute(name)
    }
    unsub = cond.subscribe(callback)
    return
  }

  // Dynamic value path
  if (typeof obj.valueSignal === 'string') {
    const valueSig = resolveSource(obj.valueSignal)
    if (!valueSig) return
    if (valueSig.__kind !== 'signal' && valueSig.__kind !== 'computed' && valueSig.__kind !== 'propSignal') return

    const cond = resolveSource(condId)
    if (!cond) return
    if (cond.__kind !== 'signal' && cond.__kind !== 'computed' && cond.__kind !== 'propSignal') return

    const elRef = new WeakRef(el)
    let unsubCond: (() => void) | null = null
    let unsubVal: (() => void) | null = null

    const condCb = (flag: unknown): void => {
      const derefed = elRef.deref()
      if (!derefed) {
        unsubCond?.()
        unsubVal?.()
        return
      }
      if (flag) derefed.setAttribute(name, String(valueSig.get()))
      else derefed.removeAttribute(name)
    }
    const valCb = (v: unknown): void => {
      const derefed = elRef.deref()
      if (!derefed) {
        unsubCond?.()
        unsubVal?.()
        return
      }
      if ((cond as Signal<boolean>).get()) {
        derefed.setAttribute(name, String(v))
      }
    }
    unsubCond = cond.subscribe(condCb)
    unsubVal = valueSig.subscribe(valCb)
  }
}
