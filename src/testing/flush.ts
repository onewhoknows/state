import { domSettled } from '../fe/scheduler/domSettled.ts'

/**
 * Await until the scheduler is idle and one microtask has drained. Use
 * after mutations when a test needs to observe DOM that a subscriber wrote.
 *
 * Matches Vue's `nextTick()` / Svelte's `flushSync()` ergonomics.
 *
 *   calculator.reset()
 *   await flush()
 *   expect(el.textContent).toBe('')
 */
export async function flush(): Promise<void> {
  await domSettled()
  await Promise.resolve()
}
