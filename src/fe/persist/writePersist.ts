// src/fe/persist/writePersist.ts
//
// Debounced write to localStorage / sessionStorage.
//
// Leading-edge debounce:
//   - First write after idle → immediate (UI feels instant)
//   - Subsequent writes within 100ms → coalesced, written on timer expiry
//   - Any flush (visibilitychange, test cleanup) → committed immediately
//
// Why: synchronous localStorage.setItem is ~50-200µs per call. For a
// high-frequency persisted signal (slider at 60Hz), that's 3-12ms/sec on
// the main thread. Debounce reduces to ~10 writes/sec for that case.
//
// Existing tests still pass — single set = immediate write (leading edge).
// Tests that do rapid sets need to advance timers or call flush.

import type { PersistInfo } from '../../types.ts'

type PendingWrite = {
  info: PersistInfo
  value: unknown
  timeoutId: ReturnType<typeof setTimeout>
}

const pendingWrites = new Map<string, PendingWrite>()
const DEBOUNCE_MS = 100

function writeNow(info: PersistInfo, value: unknown): void {
  try {
    const storage = info.type === 'localStorage'
      ? globalThis.localStorage
      : globalThis.sessionStorage
    if (!storage) return
    storage.setItem(info.key, JSON.stringify(value))
  } catch {
    // quota exceeded, private mode, etc. — silently ignore
  }
}

export function writePersist(info: PersistInfo, value: unknown): void {
  const key = `${info.type}:${info.key}`
  const pending = pendingWrites.get(key)

  if (pending) {
    // Within the debounce window — coalesce, keep timer
    pending.value = value
    return
  }

  // Leading edge — write immediately, start debounce window
  writeNow(info, value)

  const timeoutId = setTimeout(() => {
    const latest = pendingWrites.get(key)
    pendingWrites.delete(key)
    if (!latest) return
    // Trailing edge — only write if a subsequent value replaced the leading one
    if (latest.value !== value) {
      writeNow(info, latest.value)
    }
  }, DEBOUNCE_MS)

  pendingWrites.set(key, { info, value, timeoutId })
}

/**
 * Commit any pending debounced writes immediately. Called from:
 *   - `visibilitychange` handler when the tab becomes hidden (navigation,
 *     tab close, backgrounding) — ensures writes flush before the tab is
 *     terminated
 *   - `testState()` — ensures no pending writes leak between tests
 */
export function flushPersistWrites(): void {
  for (const [key, pending] of Array.from(pendingWrites.entries())) {
    clearTimeout(pending.timeoutId)
    pendingWrites.delete(key)
    writeNow(pending.info, pending.value)
  }
}
