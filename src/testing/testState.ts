// src/testing/testState.ts
//
// Reset all global state between tests. Call in `beforeEach`.
//
// What it clears:
//   - registry: `lookup()` / `wireElement()` see nothing from previous tests
//   - signalsByKey: cross-tab persist sync doesn't leak between tests
//   - localStorage / sessionStorage (when available — jsdom or browser)
//   - storageSyncStarted flag: allows `startStorageSync()` to be called fresh
//
// What it does NOT clear:
//   - DOM (use `document.body.innerHTML = ''` if your test touches DOM)
//   - `vi.useFakeTimers()` state (call `vi.useRealTimers()` if you use fake timers)

import { resetBatch } from '../fe/batch.ts'
import { resetScheduler } from '../fe/scheduler.ts'
import { clearRegistry } from '../runtime/registry.ts'
import { signalsByKey } from '../fe/persist/signalsByKey.ts'
import { resetStorageSync } from '../fe/persist/startStorageSync.ts'

export function testState(): void {
  clearRegistry()
  signalsByKey.clear()
  resetStorageSync()
  resetScheduler()
  resetBatch()

  try {
    localStorage.clear()
  } catch {
    // localStorage unavailable (Node env, private mode, etc.)
  }
  try {
    sessionStorage.clear()
  } catch {
    // sessionStorage unavailable
  }
}
