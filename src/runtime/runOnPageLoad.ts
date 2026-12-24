// src/runtime/runOnPageLoad.ts

import { hydrate } from './hydrate.ts'
import { wireTree } from './wire/wireTree.ts'
import { startStorageSync } from '../fe/persist/startStorageSync.ts'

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
}
