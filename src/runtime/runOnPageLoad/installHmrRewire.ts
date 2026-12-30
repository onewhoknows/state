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
    let needsReapply = false

    for (const m of mutations) {
      // 1. Additions — wire fresh subtrees
      for (const node of m.addedNodes) {
        if (node.nodeType === 1) wireTree(node as Element)
      }

      // 2. Removals from each-wrappers — if records now point at gone
      //    elements, re-wire the wrapper (reconcile restores the rows)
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

      // 3. Attribute removal of data-state-wired — HMR signal.
      //    hot-reload's server-vs-client attribute diff strips this marker
      //    from every element that existed at initial load (server HTML
      //    doesn't carry it). Any such removal tells us the diff ran and
      //    state-driven attributes (like `hidden` from data-state-attribute)
      //    were probably stripped alongside it.
      //
      //    We don't re-wire the element here — its listeners and
      //    subscriptions from initial load are still active (HMR only
      //    strips attributes, not listeners); re-wiring would double-attach
      //    event handlers (addEventListener doesn't dedupe across fresh
      //    closures). We just reapply current signal values into the DOM.
      if (m.type === 'attributes' && m.attributeName === 'data-state-wired') {
        const el = m.target as Element
        if (!el.hasAttribute('data-state-wired')) {
          needsReapply = true
        }
      }
    }

    // Re-wire affected each-wrappers — removes the marker (no-op if HMR
    // already removed it) so wireElement runs; wireEach disposes the old
    // state via cleanup and reconciles fresh.
    for (const el of toRewire) {
      el.removeAttribute('data-state-wired')
      wireTree(el)
    }

    // Re-apply state to non-each bindings if HMR was detected. Fixes
    // `hidden` on data-state-attribute elements, textContent on
    // data-state-text, value on data-state-model, innerHTML on
    // data-state-html. Does not re-subscribe — subscriptions from initial
    // load are still active.
    if (needsReapply) {
      reapplyState()
    }
  })

  // Watch childList (additions + removals) AND attribute mutations on
  // `data-state-wired` only — the attribute-filtered observation is cheap
  // (only fires for that specific attribute) and gives us a reliable HMR
  // signal independent of whether hot-reload removed any children.
  state.hmrObserver.observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['data-state-wired'],
  })
}
