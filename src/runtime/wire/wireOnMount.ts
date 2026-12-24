// state/src/runtime/wire/wireOnMount.ts

import { lookup } from '../registry.ts'
import { makeDomContext } from '../../fe/makeDomContext.ts'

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

  const args = Array.isArray(payload.args) ? payload.args : []
  const domCtx = makeDomContext(el)
  const context = {
    doc: domCtx.doc,
    win: domCtx.win,
    html: domCtx.html,
    body: domCtx.body,
    el: domCtx.el,
    args,
  }
    ; (action as (...a: unknown[]) => void)(context)
}
