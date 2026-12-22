// src/runtime/wireOnMount.ts
//
// Handle `data-state-on-mount` with JSON payload { id, args? }. Invokes the
// action immediately with a MountContext:
//   { doc, win, html, body, el }
// plus any args from the payload.
//
// Runs LAST in wireElement — so the action sees the element in its fully-wired
// state (text updates, attribute bindings, etc. all already applied).

import { lookup } from '../registry.ts'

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
  const context = {
    doc: document,
    win: window,
    html: document.documentElement,
    body: document.body,
    el,
  }
    ; (action as (...a: unknown[]) => void)(context, ...args)
}
