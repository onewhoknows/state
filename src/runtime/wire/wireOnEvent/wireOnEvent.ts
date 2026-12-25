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

    const beArgs: Record<string, unknown> = payload.beArgs && typeof payload.beArgs === 'object' && !Array.isArray(payload.beArgs)
      ? (payload.beArgs as Record<string, unknown>)
      : {}

    const options = payload.options as AddEventListenerOptions | undefined
    const hasFeEachItem = payload.feEachItem === true

    const listener = (e: Event) => {
      const action = lookup(actionId)
      if (!action || action.__kind !== 'action') return

      let feEachItem: unknown = undefined

      if (hasFeEachItem) {
        feEachItem = resolveCurrentRowItem(e)
        if (feEachItem === undefined) return
      }

      const domCtx = makeDomContext(el)

      const ctx: EventContext<Element, unknown, Record<string, unknown>> = {
        el,
        beArgs,
        feEachItem,
        doc: domCtx.doc,
        win: domCtx.win,
        html: domCtx.html,
        body: domCtx.body,
        __isEventContext: true,
        event: e as EventWith<Element>,
      };

      (action as (ctx: EventContext) => void)(ctx);
    }

    if (options && Object.keys(options).length > 0) {
      el.addEventListener(eventName, listener, options)
    } else {
      el.addEventListener(eventName, listener)
    }
  }
}
