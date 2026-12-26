// src/runtime/wire/wireSet.ts
//
// Handle `data-state-set-<signalId>="<jsonValue>"` attributes. Sets the named
// signal's value from the attribute's JSON payload. Runs before wireText so
// the text subscriber's initial call sees the set value (not the initial).
//
// Supports Signal and PropSignal (prop writes through to the parent object's
// setProp).

import { resolveSource } from '../resolveSource'

const SET_PREFIX = 'data-state-set-'

export function wireSet(el: Element): void {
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

    const source = resolveSource(signalId)
    if (source && (source.__kind === 'signal' || source.__kind === 'propSignal')) {
      source.set(value)
    }
  }
}
