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
 *
 * Distinguishes hot-reload removals (state retained, DOM gone → false)
 * from app-driven removals (both cleared → true).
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
      // Wire newly-added elements (the existing behavior)
      for (const node of m.addedNodes) {
        if (node.nodeType === 1) wireTree(node as Element)
      }

      // Handle removals from an each-wrapper. hot-reload may replace the
      // ul's innerHTML with fresh server HTML (template-only), removing
      // the real rows. That bypasses the wire layer's normal cleanup, so
      // the each-state still has records for the removed elements.
      //
      // Only re-wire when state is actually out of sync — normal
      // app-driven removals (removeOneEachItem) delete both the DOM
      // element AND the state record, so they stay in sync.
      if (m.removedNodes.length > 0) {
        // We observe document.body with subtree:true — all mutation
        // targets are descendants of body, which are Elements (only
        // Elements, Documents, and DocumentFragments can have children
        // modified; Documents and DocumentFragments never appear inside
        // body). Safe to cast.
        let ancestor: Element | null = m.target as Element
        while (ancestor && !ancestor.hasAttribute('data-state-each')) {
          ancestor = ancestor.parentElement
        }
        if (ancestor && ancestor.hasAttribute('data-state-wired')) {
          if (!stateIsInSync(ancestor)) {
            toRewire.add(ancestor)
          }
        }
      }
    }

    // Re-wire affected each-wrappers. Remove the marker first so
    // wireElement runs, then wire — the wireEach flow disposes the old
    // state via cleanup and reconciles fresh, so no double-wiring.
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
