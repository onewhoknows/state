// src/runtime/wire/wireOnChange.ts

import { lookup } from '../registry.ts'
import { makeDomContext } from '../../fe/makeDomContext.ts'
import type { ChangeContext } from '../../fe/types.ts'

const ON_CHANGE_ATTR = 'data-state-on-change'
const WIRED_MARKER = 'data-state-on-change-wired'

export function wireOnChange(el: Element): void {
  if (el.hasAttribute(WIRED_MARKER)) return

  const id = el.getAttribute(ON_CHANGE_ATTR)
  if (!id) return

  const listener = lookup(id)
  if (!listener || listener.__kind !== 'action') return

  const ctx = makeDomContext(el) as ChangeContext
  const result = (listener as unknown as (ctx: ChangeContext) => unknown)(ctx)
    ; (el as unknown as { __changeListenerUnsubs: Array<() => void> }).__changeListenerUnsubs =
      Array.isArray(result) ? (result as Array<() => void>) : []

  el.setAttribute(WIRED_MARKER, '')
}
