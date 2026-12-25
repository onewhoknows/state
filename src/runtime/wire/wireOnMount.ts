// src/runtime/wire/wireOnMount.ts

import { lookup } from '../registry.ts'
import type { MountContext } from '../../types.ts'
import { makeDomContext } from '../../fe/makeDomContext.ts'
import { resolveRowFromElement } from './resolveRowFromElement.ts'

const ON_MOUNT_ATTR = 'data-state-on-mount'

export function wireOnMount(el: Element): void {
  const spec = el.getAttribute(ON_MOUNT_ATTR)
  if (!spec) return

  let parsed: unknown
  try {
    parsed = JSON.parse(spec)
  } catch {
    return
  }

  if (!parsed || typeof parsed !== 'object') return
  const payload = parsed as Record<string, unknown>
  if (typeof payload.id !== 'string') return

  const action = lookup(payload.id)
  if (!action || action.__kind !== 'action') return

  const actionArgs: Record<string, unknown> = payload.beArgs && typeof payload.beArgs === 'object' && !Array.isArray(payload.beArgs)
    ? (payload.beArgs as Record<string, unknown>)
    : {}

  const hasRow = payload.feEachItem === true

  let feEachItem: unknown = undefined

  if (hasRow) {
    feEachItem = resolveRowFromElement(el)
    if (feEachItem === undefined) return
  }

  const domCtx = makeDomContext(el)

  const ctx: MountContext<Element, unknown, Record<string, unknown>> = {
    el,
    feEachItem,
    doc: domCtx.doc,
    win: domCtx.win,
    html: domCtx.html,
    body: domCtx.body,
    beArgs: actionArgs,
    __isMountContext: true,
  };

  (action as (ctx: MountContext) => void)(ctx);
}
