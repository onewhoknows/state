// src/runtime/runOnPageLoad/reapplyModel.ts

import { lookup } from '../registry.ts'
import { isSubscribable } from './isSubscribable.ts'

/**
 * Re-apply `data-state-model` — read the signal and write its value to
 * `el.value`. Only applies to HTMLInputElement / HTMLTextAreaElement (the
 * element types `wireModel` binds to). Skips `__each-item__` bindings.
 */
export function reapplyModel(el: Element): void {
  const id = el.getAttribute('data-state-model')
  if (!id || id.startsWith('__each-item__')) return

  const source = lookup(id)
  if (!isSubscribable(source)) return

  if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) {
    el.value = String(source.get() ?? '')
  }
}
