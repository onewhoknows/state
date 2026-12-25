// src/runtime/wire/wireEach/cloneTemplateEachItem.ts
//
// Clone the template's content and substitute `__KEY__` in every element
// (top-level + descendants). Returns the top-level elements — the caller
// inserts them before the template element.

import { substituteKey } from './substituteKey.ts'

export function cloneTemplateEachItem(template: HTMLTemplateElement, keyValue: string): Element[] {
  const fragment = template.content.cloneNode(true) as DocumentFragment
  const elements = Array.from(fragment.children)

  for (const el of elements) {
    substituteKey(el, keyValue)
    for (const desc of Array.from(el.querySelectorAll('*'))) {
      substituteKey(desc, keyValue)
    }
  }
  return elements
}
