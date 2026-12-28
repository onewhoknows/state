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
export declare function flush(): Promise<void>;
//# sourceMappingURL=flush.d.ts.map