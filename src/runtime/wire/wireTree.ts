// src/runtime/wireTree.ts
//
// Walk a root's subtree and wire every element with any data-state-* attribute.
// `querySelectorAll('*')` + attribute-name check is O(N) — same complexity as
// Solid/Vue/Svelte hydration, but the constant factor is tiny (attribute name
// prefix check on ~5 attributes per element).
//
// Elements already wired (marker present) are skipped by wireElement — so
// calling wireTree twice on overlapping subtrees is safe.

import { wireElement } from './wireElement.ts'

export function wireTree(root: Document | Element): void {
  console.log('[wireTree]', {
    root: root instanceof Document ? 'Document' : `${root.tagName}${root.id ? '#' + root.id : ''}`,
    descendants: root.querySelectorAll('*').length,
  })
  if (root instanceof Element && hasStateAttribute(root)) {
    wireElement(root)
  }

  for (const el of root.querySelectorAll('*')) {
    if (hasStateAttribute(el)) {
      wireElement(el)
    }
  }
}

function hasStateAttribute(el: Element): boolean {
  for (const attr of Array.from(el.attributes)) {
    if (attr.name.startsWith('data-state-')) return true
  }
  return false
}
