import { clearRegistry } from '../runtime/registry.ts'
import { signalsByKey } from '../fe/persist/signalsByKey.ts'
import { resetStorageSync } from '../fe/persist/startStorageSync.ts'
import { flushPersistWrites } from '../fe/persist/writePersist.ts'
import { resetBatch } from '../fe/batch.ts'
import { resetScheduler } from '../fe/scheduler/resetScheduler.ts'

export function testState(): void {
  clearRegistry()
  signalsByKey.clear()
  resetStorageSync()
  resetScheduler()
  resetBatch()
  try {
    flushPersistWrites()  // commit any pending writes before clearing
  } catch { /* ignore */ }
  try {
    localStorage.clear()
  } catch { /* ignore */ }
  try {
    sessionStorage.clear()
  } catch { /* ignore */ }
}
