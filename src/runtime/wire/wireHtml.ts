// src/runtime/wire/wireHtml.ts

import { lookup } from '../registry.ts'
import { wireElement } from './wireElement.ts'

const HTML_ATTR = 'data-state-html'

export function wireHtml(el: Element): void {
  const id = el.getAttribute(HTML_ATTR)
  if (!id) return

  const source = lookup(id)
  if (!source || (source.__kind !== 'signal' && source.__kind !== 'computed')) return

  const elRef = new WeakRef(el)
  let unsub: (() => void) | null = null
  const apply = (value: unknown): void => {
    const derefed = elRef.deref()
    if (!derefed) {
      unsub?.()
      return
    }
    derefed.innerHTML = String(value ?? '')

    for (const descendant of Array.from(derefed.querySelectorAll('*'))) {
      if (hasStateAttribute(descendant)) {
        wireElement(descendant)
      }
    }
  }
  // subscribe fires immediately — runs the initial apply
  unsub = source.subscribe(apply)
}

function hasStateAttribute(el: Element): boolean {
  for (const name of el.getAttributeNames()) {
    if (name.startsWith('data-state-')) return true
  }
  return false
}
