// src/runtime/runOnPageLoad/reapplyState.ts

import { reapplyText } from './reapplyText.ts'
import { reapplyModel } from './reapplyModel.ts'
import { reapplyHtml } from './reapplyHtml.ts'
import { reapplyAttribute } from './reapplyAttribute.ts'

/**
 * Re-apply current signal values into the DOM without re-subscribing.
 *
 * Called after HMR: hot-reload's attribute diff strips state-driven
 * attributes (like `hidden` from `data-state-attribute`) because the
 * server HTML doesn't carry them. The subscriptions from initial load
 * are still active — the DOM just needs its visible state restored.
 *
 * Delegates per-binding work to `reapply{Text,Model,Html,Attribute}`.
 * Skips `__each-item__` bindings — those are re-applied by `wireEach`'s
 * reconcile path. Does not touch `data-state-set-<id>` — those seed the
 * signal once and never re-run.
 */
export function reapplyState(): void {
  for (const el of document.querySelectorAll('*')) {
    reapplyText(el)
    reapplyModel(el)
    reapplyHtml(el)
    reapplyAttribute(el)
  }
}
