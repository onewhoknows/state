// src/runtime/runOnPageLoad/installHmrRewire.ts

import { wireTree } from '../wire/wireTree.ts'
import { state } from './state.ts'
import { stateIsInSync } from './stateIsInSync.ts'
import { reapplyState } from './reapplyState.ts'

/**
 * Dev-only re-wire observer.
 *
 * Watches three HMR signals:
 *   1. childList additions — fresh subtrees from an HMR swap (or app-driven
 *      inserts) — wired via wireTree
 *   2. childList removals from each-wrappers — if state is now out of sync
 *      with the DOM, re-wire the wrapper (reconcile restores rows)
 *   3. attribute removals of `data-state-wired` — hot-reload's server-vs-
 *      client attribute diff strips this marker (server HTML doesn't carry
 *      it). Detecting the removal is our signal that the HMR cycle ran a
 *      document-wide attribute diff; state-driven attributes (like `hidden`
 *      from data-state-attribute) were likely stripped too — reapplyState
 *      restores them without touching listeners or subscriptions.
 *
 * After reapplyState, stripped elements are **re-marked** so the next HMR
 * can detect them being stripped again. Without this, the second+ HMR cycle
 * sees no marker-removal mutations (already gone) and reapplyState never
 * runs — leaving state-driven attributes like `hidden` stuck in their
 * server-default (absent) state.
 *
 * Idempotent — the first call installs the observer, subsequent calls no-op.
 * `hot` defaults to `import.meta.hot` (undefined in production → no observer).
 */
export function installHmrRewire(
  hot: unknown = (import.meta as { hot?: unknown }).hot,
): void {
  if (!hot) return
  if (state.hmrObserver) return
  if (typeof MutationObserver === 'undefined') return
  if (typeof document === 'undefined' || !document.body) return

  state.hmrObserver = new MutationObserver((mutations) => {
    const toRewire = new Set<Element>()
    const strippedElements = new Set<Element>()
    let needsReapply = false

    for (const m of mutations) {
      // 1. Additions — wire fresh subtrees
      for (const node of m.addedNodes) {
        if (node.nodeType === 1) wireTree(node as Element)
      }

      // 2. Removals from each-wrappers — if records now point at gone
      //    elements, re-wire the wrapper (reconcile restores rows)
      if (m.removedNodes.length > 0) {
        let ancestor: Element | null = m.target as Element
        while (ancestor && !ancestor.hasAttribute('data-state-each')) {
          ancestor = ancestor.parentElement
        }
        if (ancestor && !stateIsInSync(ancestor)) {
          toRewire.add(ancestor)
          needsReapply = true
        }
      }

      // 3. Attribute removal of data-state-wired — HMR signal
      if (m.type === 'attributes' && m.attributeName === 'data-state-wired') {
        const el = m.target as Element
        if (!el.hasAttribute('data-state-wired')) {
          needsReapply = true
          strippedElements.add(el)
        }
      }
    }

    // Re-wire affected each-wrappers
    for (const el of toRewire) {
      el.removeAttribute('data-state-wired')
      wireTree(el)
    }

    // Re-apply state to non-each bindings if HMR was detected.
    // Then re-mark elements whose marker was stripped so the next HMR cycle
    // can detect their removal again — keeping reapplyState running on
    // every HMR, not just the first.
    if (needsReapply) {
      reapplyState()

      for (const el of strippedElements) {
        // Only re-mark if the element is still state-bound. If HMR also
        // removed all its data-state-* attributes (rare), don't lie by
        // marking it as wired.
        if (hasStateAttribute(el)) {
          el.setAttribute('data-state-wired', '')
        }
      }
    }
  })

  state.hmrObserver.observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['data-state-wired'],
  })
}

/**
 * True when the element carries at least one `data-state-*` attribute.
 * Local copy (wireTree's hasStateAttribute is private). Re-marking is
 * only meaningful for elements that are actually state-bound.
 */
function hasStateAttribute(el: Element): boolean {
  for (const attr of Array.from(el.attributes)) {
    if (attr.name.startsWith('data-state-')) return true
  }
  return false
}
