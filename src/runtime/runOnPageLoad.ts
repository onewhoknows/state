// src/runtime/runOnPageLoad.ts

import { hydrate } from './hydrate.ts'
import { wireTree } from './wire/wireTree.ts'
import { startStorageSync } from '../fe/persist/startStorageSync.ts'
import { getEachState } from './eachState.ts'

let hmrObserver: MutationObserver | null = null

export async function runOnPageLoad(): Promise<void> {
  if (typeof document === 'undefined') return

  if (document.readyState === 'loading') {
    await new Promise<void>((resolve) => {
      document.addEventListener('DOMContentLoaded', () => resolve(), { once: true })
    })
  }

  hydrate()
  wireTree(document)
  startStorageSync()
  installHmrRewire()
}

/**
 * True when the each-wrapper's internal record state matches the DOM —
 * every record's elements are still descendants of the wrapper. Returns
 * true when there's no state (nothing to check).
 */
function stateIsInSync(wrapper: Element): boolean {
  const state = getEachState(wrapper)
  if (!state) return true

  for (const record of state.records.values()) {
    for (const el of record.elements) {
      if (!wrapper.contains(el)) return false
    }
  }
  return true
}

export function installHmrRewire(
  hot: unknown = (import.meta as { hot?: unknown }).hot,
): void {
  if (!hot) return
  if (hmrObserver) return
  if (typeof MutationObserver === 'undefined') return
  if (typeof document === 'undefined' || !document.body) return

  hmrObserver = new MutationObserver((mutations) => {
    const toRewire = new Set<Element>()

    for (const m of mutations) {
      // Wire newly-added elements (fresh subtrees from HMR swap, or
      // app-driven inserts that weren't already wired)
      for (const node of m.addedNodes) {
        if (node.nodeType === 1) wireTree(node as Element)
      }

      // Handle removals from an each-wrapper. hot-reload's diff can
      // remove child <li>s and/or strip the `data-state-wired` marker
      // (server HTML doesn't carry it). If the wrapper still exists
      // with `data-state-each` but its records point to elements no
      // longer in the DOM, re-wire.
      //
      // We don't gate on `data-state-wired` — hot-reload may have
      // removed it during attribute reconciliation. `stateIsInSync`
      // is the real gate: it returns true when there's no state
      // (fresh additions handled by the addedNodes path) or when
      // state matches DOM (normal app removals). It returns false
      // only when state and DOM have diverged — which is exactly
      // the case we want to fix.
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

    // Re-wire affected each-wrappers. Remove the marker first (no-op if
    // already removed by HMR) so wireElement runs; the wireEach flow
    // disposes the old state via cleanup and reconciles fresh, so no
    // double-wiring.
    for (const el of toRewire) {
      el.removeAttribute('data-state-wired')
      wireTree(el)
    }
  })

  hmrObserver.observe(document.body, { childList: true, subtree: true })
}

export function stopHmrRewire(): void {
  hmrObserver?.disconnect()
  hmrObserver = null
}
