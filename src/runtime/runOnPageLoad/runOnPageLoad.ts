// src/runtime/runOnPageLoad/runOnPageLoad.ts

import { hydrate } from '../hydrate.ts'
import { wireTree } from '../wire/wireTree.ts'
import { startStorageSync } from '../../fe/persist/startStorageSync.ts'
import { installHmrRewire } from './installHmrRewire.ts'

/**
 * Main entry point — runs on client module load. Hydrates signals from the
 * inline `<script id="onewhoknows-state">` payload, wires all `data-state-*`
 * attributes in the document, starts cross-tab storage sync, and (in dev)
 * installs the HMR rewire observer.
 */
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
