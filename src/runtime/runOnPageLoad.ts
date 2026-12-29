// src/runtime/runOnPageLoad.ts

import { hydrate } from './hydrate.ts'
import { wireTree } from './wire/wireTree.ts'
import { startStorageSync } from '../fe/persist/startStorageSync.ts'

let hmrObserver: MutationObserver | null = null

export async function runOnPageLoad(): Promise<void> {
  console.log('[runOnPageLoad] entry', { hasHot: !!(import.meta as { hot?: unknown }).hot })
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
  console.log('[runOnPageLoad] observer installed:', hmrObserver !== null)
}

/**
 * Dev-only re-wire observer. Idempotent — the first call installs the
 * observer, subsequent calls no-op. `hot` defaults to `import.meta.hot`,
 * so in production builds (where it's undefined) this is a fast no-op.
 *
 * Exported with an explicit `hot` param for testing — production callers
 * don't need to pass it (the default reads `import.meta.hot`).
 */
export function installHmrRewire(
  hot: unknown = (import.meta as { hot?: unknown }).hot,
): void {
  if (!hot) return
  if (hmrObserver) return
  if (typeof MutationObserver === 'undefined') return
  if (typeof document === 'undefined' || !document.body) return

  hmrObserver = new MutationObserver((mutations) => {
    console.log('[installHmrRewire] observer FIRED', {
      mutationCount: mutations.length,
      summary: mutations.map(m => ({
        type: m.type,
        added: m.addedNodes.length,
        removed: m.removedNodes.length,
      })),
    })

    // Config only observes childList mutations, so `m.type` is always
    // 'childList' here — no need to filter by type. `subtree: true` catches
    // additions at any depth; `wireElement` is idempotent via the
    // `data-state-wired` marker so already-wired elements are skipped.
    for (const m of mutations) {
      for (const node of m.addedNodes) {
        if (node.nodeType === 1) {
          const el = node as Element
          console.log('[installHmrRewire] wiring added element:', el.tagName, el.id || '(no id)')
          wireTree(el)
        }
      }
    }
  })

  hmrObserver.observe(document.body, { childList: true, subtree: true })
  console.log('[installHmrRewire] installed')
}

export function stopHmrRewire(): void {
  hmrObserver?.disconnect()
  hmrObserver = null
}
