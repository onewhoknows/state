// src/runtime/wireHtml.ts
//
// Handle `data-state-html="<signalId>"`. Sets innerHTML to the string value
// of the signal/computed, then walks descendants to wire any data-state-*
// attributes in the freshly-inserted HTML.
//
// Imports wireElement from ./wireElement.ts (which imports wireHtml) —
// circular ESM dependency. Safe: neither module calls the other at module
// evaluation time; the cycle resolves to live bindings.

import { lookup } from '../registry.ts'
import { wireElement } from './wireElement.ts'

const HTML_ATTR = 'data-state-html'

export function wireHtml(el: Element): void {
  const id = el.getAttribute(HTML_ATTR)
  if (!id) return

  const source = lookup(id)
  if (!source || (source.__kind !== 'signal' && source.__kind !== 'computed')) return

  const apply = (value: unknown) => {
    el.innerHTML = String(value ?? '')

    for (const descendant of Array.from(el.querySelectorAll('*'))) {
      if (hasStateAttribute(descendant)) {
        wireElement(descendant)
      }
    }
  }

  apply(source.get())
  source.subscribe(apply)
}

function hasStateAttribute(el: Element): boolean {
  for (const name of el.getAttributeNames()) {
    if (name.startsWith('data-state-')) return true
  }
  return false
}
