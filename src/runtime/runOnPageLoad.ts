// src/runtime/runOnPageLoad.ts
//
// Entry point for the client bundle. Hydrates signals from #onewhoknows-state,
// then wires the entire document. Awaits DOMContentLoaded if the document is
// still loading.

import { hydrate } from './hydrate.ts'
import { wireTree } from './wireTree.ts'

export async function runOnPageLoad(): Promise<void> {
  if (typeof document === 'undefined') return

  if (document.readyState === 'loading') {
    await new Promise<void>((resolve) => {
      document.addEventListener('DOMContentLoaded', () => resolve(), { once: true })
    })
  }

  hydrate()
  wireTree(document)
}
