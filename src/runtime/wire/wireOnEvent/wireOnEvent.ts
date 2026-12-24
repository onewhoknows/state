// src/runtime/wire/wireOnEvent/wireOnEvent.ts
//
// Handle `data-state-on-<eventName>` with JSON payloads:
//   { id, args?, options?, row? }
// Adds an addEventListener that looks up the action at click time (so HMR
// swaps work) and invokes it with (event, ...args). When `row: true` is in
// the payload, resolveCurrentRowItem finds the current item from the
// enclosing each row and passes it as the 2nd arg: (event, item, ...args).
//
// `data-state-on-mount` is explicitly skipped — that belongs to wireOnMount.

import { lookup } from '../../registry.ts'
import { resolveCurrentRowItem } from './resolveCurrentRowItem.ts'

const ON_PREFIX = 'data-state-on-'
const ON_MOUNT_ATTR = 'data-state-on-mount'

export function wireOnEvent(el: Element): void {
  for (const name of el.getAttributeNames()) {
    if (!name.startsWith(ON_PREFIX)) continue
    if (name === ON_MOUNT_ATTR) continue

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
    const hasRow = payload.row === true

    const listener = (e: Event) => {
      const action = lookup(actionId)
      if (!action || action.__kind !== 'action') return

      if (hasRow) {
        const item = resolveCurrentRowItem(e)
        if (item === undefined) return
          ; (action as (...a: unknown[]) => void)(e, item, ...actionArgs)
        return
      }

      ; (action as (...a: unknown[]) => void)(e, ...actionArgs)
    }

    if (options && Object.keys(options).length > 0) {
      el.addEventListener(eventName, listener, options)
    } else {
      el.addEventListener(eventName, listener)
    }
  }
}
