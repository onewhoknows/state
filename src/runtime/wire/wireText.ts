// src/runtime/wireText.ts
//
// Handle `data-state-text="<signalId>"`. Subscribes to the named signal or
// computed and sets `el.textContent = String(value)` on every change.

import { lookup } from '../registry.ts'

const TEXT_ATTR = 'data-state-text'

export function wireText(el: Element): void {
  const id = el.getAttribute(TEXT_ATTR)
  if (!id) return

  const source = lookup(id)
  if (!source || (source.__kind !== 'signal' && source.__kind !== 'computed')) return

  source.subscribe((value: unknown) => {
    el.textContent = String(value)
  })
}
