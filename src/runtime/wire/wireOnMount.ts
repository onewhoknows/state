// src/runtime/wire/wireOnMount.ts

import { lookup } from '../registry.ts'
import { makeDomContext } from '../../fe/makeDomContext.ts'
import { resolveRowFromElement } from './resolveRowFromElement.ts'
import type { MountContext } from '../../types.ts'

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

  const rawArgs = payload.args
  const actionArgs: Record<string, unknown> =
    rawArgs && typeof rawArgs === 'object' && !Array.isArray(rawArgs)
      ? (rawArgs as Record<string, unknown>)
      : {}

  const hasRow = payload.row === true

  let row: unknown = undefined
  if (hasRow) {
    row = resolveRowFromElement(el)
    if (row === undefined) return
  }

  const domCtx = makeDomContext(el)
  const ctx: MountContext<Element, unknown, Record<string, unknown>> = {
    doc: domCtx.doc,
    win: domCtx.win,
    html: domCtx.html,
    body: domCtx.body,
    el,
    row,
    args: actionArgs,
    __isMountContext: true,
  }
    ; (action as (ctx: MountContext) => void)(ctx)
}
