// src/runtime/runOnPageLoad/installHmrRewire.ts

import { wireTree } from '../wire/wireTree.ts'
import { state } from './state.ts'
import { stateIsInSync } from './stateIsInSync.ts'
import { reapplyState } from './reapplyState.ts'

/**
 * Dev-only re-wire observer. Watches for element additions (wired) and
 * removals from each-wrappers (state-vs-DOM sync check → possibly re-wire
 * + re-apply state).
 *
 * Idempotent — the first call installs the observer; subsequent calls
 * no-op. `hot` defaults to `import.meta.hot`, so production builds (where
 * it's undefined) skip the observer entirely.
 *
 * Exported with an explicit `hot` param for testing — production callers
 * don't need to pass it (the default reads `import.meta.hot`).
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

    for (const m of mutations) {
      // Wire newly-added elements (fresh subtrees from HMR swap, or
      // app-driven inserts that weren't already wired)
      for (const node of m.addedNodes) {
        if (node.nodeType === 1) wireTree(node as Element)
      }

      // Handle removals from an each-wrapper. hot-reload may replace the
      // ul's children with fresh server HTML (template-only) and strip
      // the marker — that bypasses the wire layer's normal cleanup, so
      // the each-state still has records for the removed elements.
      if (m.removedNodes.length > 0) {
        let ancestor: Element | null = m.target as Element
        while (ancestor && !ancestor.hasAttribute('data-state-each')) {
          ancestor = ancestor.parentElement
        }
        if (ancestor && !stateIsInSync(ancestor)) {
          toRewire.add(ancestor)
        }
      }
    }

    // Re-wire affected each-wrappers — removes the marker (no-op if
    // hot-reload already removed it) so wireElement runs; wireEach
    // disposes the old state via cleanup and reconciles fresh.
    for (const el of toRewire) {
      el.removeAttribute('data-state-wired')
      wireTree(el)
    }

    // If any each-wrapper went out of sync, this is the HMR signal — the
    // whole document likely lost its `data-state-wired` markers AND any
    // state-driven attributes (like `hidden` from data-state-attribute)
    // from hot-reload's attribute diff. Re-apply state to every binding
    // so DOM matches current signal values.
    //
    // Do NOT re-wire other elements — their listeners and subscriptions
    // from initial load are still active (hot-reload only strips
    // attributes, not listeners), and re-wiring would double-attach
    // event handlers (addEventListener doesn't dedupe across fresh
    // closures).
    if (toRewire.size > 0) {
      reapplyState()
    }
  })

  state.hmrObserver.observe(document.body, { childList: true, subtree: true })
}
