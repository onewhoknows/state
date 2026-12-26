// src/runtime/wire/wireHtml.ts

import { resolveSource } from '../resolveSource.ts'
import { wireElement } from './wireElement.ts'

const HTML_ATTR = 'data-state-html'

export function wireHtml(el: Element): void {
  const id = el.getAttribute(HTML_ATTR)
  if (!id) return

  const source = resolveSource(id)
  if (!source) return
  if (source.__kind !== 'signal' && source.__kind !== 'computed' && source.__kind !== 'propSignal') return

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
  unsub = source.subscribe(apply)
}

function hasStateAttribute(el: Element): boolean {
  for (const name of el.getAttributeNames()) {
    if (name.startsWith('data-state-')) return true
  }
  return false
}
