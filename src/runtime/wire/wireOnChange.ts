// src/runtime/wire/wireOnChange.ts

import { lookup } from '../registry.ts'
import { makeDomContext } from '../../fe/makeDomContext.ts'
import { resolveRowFromElement } from './resolveRowFromElement.ts'
import type { ChangeContext } from '../../types.ts'

const ON_CHANGE_ATTR = 'data-state-on-change'
const WIRED_MARKER = 'data-state-on-change-wired'

export function wireOnChange(el: Element): void {
  if (el.hasAttribute(WIRED_MARKER)) return

  const raw = el.getAttribute(ON_CHANGE_ATTR)
  if (!raw) return

  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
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
  }

  const domCtx = makeDomContext(el)
  const ctx: ChangeContext<Element, unknown, Record<string, unknown>> = {
    doc: domCtx.doc,
    win: domCtx.win,
    html: domCtx.html,
    body: domCtx.body,
    el,
    feEachItem: row,
    beArgs: actionArgs,
    __isChangeContext: true,
  }

  const result = (action as unknown as (ctx: ChangeContext) => unknown)(ctx)
    ; (el as unknown as { __changeListenerUnsubs: Array<() => void> }).__changeListenerUnsubs =
      Array.isArray(result) ? (result as Array<() => void>) : []

  el.setAttribute(WIRED_MARKER, '')
}
