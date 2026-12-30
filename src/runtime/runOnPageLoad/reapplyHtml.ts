// src/runtime/runOnPageLoad/reapplyHtml.ts

import { lookup } from '../registry.ts'
import { isSubscribable } from './isSubscribable.ts'

/**
 * Re-apply `data-state-html` — read the signal and write its value to
 * `el.innerHTML`. Skips `__each-item__` bindings.
 */
export function reapplyHtml(el: Element): void {
  const id = el.getAttribute('data-state-html')
  if (!id || id.startsWith('__each-item__')) return

  const source = lookup(id)
  if (!isSubscribable(source)) return

  el.innerHTML = String(source.get())
}
