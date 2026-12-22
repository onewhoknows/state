// src/runtime/wireElement.ts

import { lookup } from './registry.ts'
import type { Signal } from '../fe/types.ts'

const WIRED_MARKER = 'data-state-wired'
const ON_PREFIX = 'data-state-on-'
const TEXT_ATTR = 'data-state-text'
const ATTR_ATTR = 'data-state-attribute'
const MODEL_ATTR = 'data-state-model'
const HTML_ATTR = 'data-state-html'

export function wireElement(el: Element): void {
  if (el.hasAttribute(WIRED_MARKER)) return

  wireSet(el)
  wireText(el)
  wireAttribute(el)
  wireModel(el)
  wireOn(el)
  wireHtml(el)

  el.setAttribute(WIRED_MARKER, '')
}

function wireText(el: Element): void {
  const id = el.getAttribute(TEXT_ATTR)
  if (!id) return

  const source = lookup(id)
  if (!source || (source.__kind !== 'signal' && source.__kind !== 'computed')) return

  source.subscribe((value) => {
    el.textContent = String(value)
  })
}

function wireAttribute(el: Element): void {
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
    cond.subscribe((flag) => {
      if (flag) el.setAttribute(name, staticValue)
      else el.removeAttribute(name)
    })
    return
  }

  if (typeof obj.valueSignal === 'string') {
    const valueSig = lookup(obj.valueSignal)
    if (!valueSig || (valueSig.__kind !== 'signal' && valueSig.__kind !== 'computed')) return

    cond.subscribe((flag) => {
      if (flag) el.setAttribute(name, String(valueSig.get()))
      else el.removeAttribute(name)
    })

    valueSig.subscribe((v) => {
      if ((cond as Signal<boolean>).get()) {
        el.setAttribute(name, String(v))
      }
    })
  }
}

function wireModel(el: Element): void {
  const id = el.getAttribute(MODEL_ATTR)
  if (!id) return

  const source = lookup(id)
  if (!source || source.__kind !== 'signal') return

  if (!(el instanceof HTMLInputElement) && !(el instanceof HTMLTextAreaElement)) return

  const input = el
  source.subscribe((v) => {
    input.value = String(v ?? '')
  })
  input.addEventListener('input', () => {
    ; (source as unknown as Signal<string>).set(input.value)
  })
}

function wireOn(el: Element): void {
  for (const name of el.getAttributeNames()) {
    if (!name.startsWith(ON_PREFIX)) continue

    const eventName = name.slice(ON_PREFIX.length)
    if (!eventName) continue

    const raw = el.getAttribute(name)
    if (!raw) continue

    let parsed: unknown
    try {
      parsed = JSON.parse(raw)
    } catch {
      continue
    }

    if (!parsed || typeof parsed !== 'object') continue
    const payload = parsed as Record<string, unknown>
    if (typeof payload.id !== 'string') continue

    const actionId = payload.id
    const actionArgs = Array.isArray(payload.args) ? payload.args : []
    const options = payload.options as AddEventListenerOptions | undefined

    const listener = (e: Event) => {
      const action = lookup(actionId)
      if (action && action.__kind === 'action') {
        ; (action as (...a: unknown[]) => void)(e, ...actionArgs)
      }
    }

    if (options && Object.keys(options).length > 0) {
      el.addEventListener(eventName, listener, options)
    } else {
      el.addEventListener(eventName, listener)
    }
  }
}

const SET_PREFIX = 'data-state-set-'

function wireSet(el: Element): void {
  for (const name of el.getAttributeNames()) {
    if (!name.startsWith(SET_PREFIX)) continue

    const signalId = name.slice(SET_PREFIX.length)
    if (!signalId) continue

    const raw = el.getAttribute(name)
    if (!raw) continue

    let value: unknown
    try {
      value = JSON.parse(raw)
    } catch {
      continue
    }

    const signal = lookup(signalId)
    if (signal && signal.__kind === 'signal') {
      signal.set(value)
    }
  }
}

function wireHtml(el: Element): void {
  const id = el.getAttribute(HTML_ATTR)
  if (!id) return

  const source = lookup(id)
  if (!source || (source.__kind !== 'signal' && source.__kind !== 'computed')) return

  const apply = (value: unknown) => {
    el.innerHTML = String(value ?? '')

    // Wire any data-state-* attributes inside the freshly-inserted HTML.
    // We walk descendants directly — wireTree(el) would re-enter wireElement(el)
    // since WIRED_MARKER isn't set yet.
    for (const descendant of Array.from(el.querySelectorAll('*'))) {
      if (hasStateAttribute(descendant)) {
        wireElement(descendant)
      }
    }
  }

  apply(source.get())
  source.subscribe(apply)
}

function hasStateAttribute(el: Element): boolean {
  for (const name of el.getAttributeNames()) {
    if (name.startsWith('data-state-')) return true
  }
  return false
}
