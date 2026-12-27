// src/be/walkVnode.ts
//
// Vnode traversal for `each()`. Handles Hono JSX's vnode shapes:
// - Element: `{ tag: string, props: {...}, children: Child[], ... }`
// - Fragment: `{ tag: Fragment (function), props: {...}, children: Child[], ... }`
// - Text: raw string
// - Number: raw number
// - Null/undefined: nothing rendered
// - Array: multiple children (from `.map()` or spread)
//
// `walkTopLevelElements` visits every element that is a *top-level* element
// within the vnode (i.e. an element at the root, or an element that's a
// direct child of a fragment). It does NOT recurse into elements — those are
// children, not top-level. This is exactly what `each` needs: the "each-item
// element(s)" returned by `render()` get `data-each-item`, but nested elements
// inside a each-item are untouched.

import { Fragment } from 'hono/jsx'
import type { Child } from 'hono/jsx'

export function isFragment(vnode: Child): boolean {
  if (vnode === null || vnode === undefined || typeof vnode !== 'object') return false
  return (vnode as { tag?: unknown }).tag === Fragment
}

export function isElement(vnode: Child): boolean {
  if (vnode === null || vnode === undefined || typeof vnode !== 'object') return false
  return typeof (vnode as { tag?: unknown }).tag === 'string'
}

export function walkTopLevelElements(vnode: Child, fn: (el: any) => void): void {
  // Arrays (e.g. from .map() results) — recurse into each entry
  if (Array.isArray(vnode)) {
    for (const child of vnode) walkTopLevelElements(child, fn)
    return
  }
  // Fragment — recurse into its children; fragment is transparent
  if (isFragment(vnode)) {
    const children = (vnode as { children?: Child[] }).children
    if (Array.isArray(children)) {
      for (const child of children) walkTopLevelElements(child, fn)
    }
    return
  }
  // Element — visit; do NOT recurse (children are nested, not top-level)
  if (isElement(vnode)) {
    fn(vnode)
    return
  }
  // Text, number, boolean, null, undefined — no-op
}
