// src/runtime/wireSet.ts
//
// Handle `data-state-set-<signalId>="<jsonValue>"` attributes. Sets the named
// signal's value from the attribute's JSON payload. Runs before wireText so
// the text subscriber's initial call sees the set value (not the initial).

import { lookup } from '../registry.ts'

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

    const signal = lookup(signalId)
    if (signal && signal.__kind === 'signal') {
      signal.set(value)
    }
  }
}
