// src/runtime/wireElement.ts
//
// Wire one element from its data-state-* attributes. Delegates to the
// per-attribute wiring functions in the order below. Idempotent — marks the
// element with `data-state-wired` after wiring so a second call is a no-op.
//
// Order matters:
//   wireSet       — sets signals before subscribers attach (wireText's initial
//                   render reads the freshly-set value)
//   wireText      — subscribes
//   wireSetAttribute — subscribes
//   wireModel     — subscribes + attaches input listener
//   wireOnEvent   — attaches event listeners
//   wireHtml      — sets innerHTML + wires descendants
//   wireOnMount   — fires mount listener LAST, after all other wiring is done

import { wireSet } from './wireSet.ts'
import { wireText } from './wireText.ts'
import { wireSetAttribute } from './wireSetAttribute.ts'
import { wireModel } from './wireModel.ts'
import { wireOnEvent } from './wireOnEvent/wireOnEvent.ts'
import { wireHtml } from './wireHtml.ts'
import { wireOnMount } from './wireOnMount.ts'
import { wireOnChange } from './wireOnChange.ts'
import { wireEach } from './wireEach/wireEach.ts'

const WIRED_MARKER = 'data-state-wired'

export function wireElement(el: Element): void {
  if (el.hasAttribute(WIRED_MARKER)) {
    console.log('[wireElement] SKIP (already wired):', el.tagName, el.id)
    return
  }
  const attrs = el.getAttributeNames().filter(n => n.startsWith('data-state-'))
  console.log('[wireElement] WIRE:', el.tagName, el.id, attrs)

  wireEach(el)
  wireSet(el)
  wireText(el)
  wireSetAttribute(el)
  wireModel(el)
  wireOnEvent(el)
  wireHtml(el)
  wireOnMount(el)
  wireOnChange(el)

  el.setAttribute(WIRED_MARKER, '')
}
