// src/runtime/runOnPageLoad/reapplyText.ts

import { lookup } from '../registry.ts'
import { isSubscribable } from './isSubscribable.ts'

/**
 * Re-apply `data-state-text` — read the signal and write its value to
 * `el.textContent`. Skips `__each-item__` bindings (per-row bindings are
 * reconciled by `wireEach`). No-op when the attribute is absent, points to
 * a non-subscribable source, or the id is not in the registry.
 */
export function reapplyText(el: Element): void {
  const id = el.getAttribute('data-state-text')
  if (!id || id.startsWith('__each-item__')) return

  const source = lookup(id)
  if (!isSubscribable(source)) return

  el.textContent = String(source.get())
}
