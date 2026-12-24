// src/runtime/wire/wireOnEvent/wireOnEvent.ts

import { lookup } from '../../registry.ts'
import { makeDomContext } from '../../../fe/makeDomContext.ts'
import { resolveCurrentRowItem } from './resolveCurrentRowItem.ts'
import type { EventContext, EventWith } from '../../../types.ts'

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
    const rawArgs = payload.args
    const actionArgs: Record<string, unknown> =
      rawArgs && typeof rawArgs === 'object' && !Array.isArray(rawArgs)
        ? (rawArgs as Record<string, unknown>)
        : {}
    const options = payload.options as AddEventListenerOptions | undefined
    const hasRow = payload.row === true

    const listener = (e: Event) => {
      const action = lookup(actionId)
      if (!action || action.__kind !== 'action') return

      let row: unknown = undefined
      if (hasRow) {
        row = resolveCurrentRowItem(e)
        if (row === undefined) return
      }

      const domCtx = makeDomContext(el)
      const ctx: EventContext<Element, unknown, Record<string, unknown>> = {
        doc: domCtx.doc,
        win: domCtx.win,
        html: domCtx.html,
        body: domCtx.body,
        el,
        event: e as EventWith<Element>,
        row,
        args: actionArgs,
        __isEventContext: true,
      }
        ; (action as (ctx: EventContext) => void)(ctx)
    }

    if (options && Object.keys(options).length > 0) {
      el.addEventListener(eventName, listener, options)
    } else {
      el.addEventListener(eventName, listener)
    }
  }
}
