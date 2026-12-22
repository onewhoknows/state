// src/fe/mountListener.ts

import type { Action } from './types.ts'


/**
 * Marks a function as a "mount listener" — runs once when the element it's
 * bound to (via BE `onMount`) is wired. Unlike `eventListener` (fires on DOM
 * events), this runs immediately, receiving a `MountContext` with:
 *   - doc  — the Document
 *   - win  — the Window
 *   - html — document.documentElement (shorthand)
 *   - body — document.body (shorthand)
 *   - el   — the element the `onMount` binding is placed on
 *
 * ## HMR + idempotency
 *
 * `mountListener` callbacks run at wire time (once per page load). When a
 * `.state.ts` file changes via HMR, the compiled proxy re-executes but
 * `wireElement` does NOT re-run (the DOM element already has
 * `data-state-wired`). So the mount listener does not re-fire in the normal
 * HMR path.
 *
 * BUT: if you call `runOnPageLoad()` more than once (e.g., after replacing
 * innerHTML of a container), OR if a future HMR update re-wires elements,
 * the mount listener WILL fire again — and any `addEventListener` inside
 * it would attach a duplicate listener.
 *
 * **Guard against re-attachment** with a module-level flag:
 *
 * ```typescript
 * let started = false
 *
 * export const install = mountListener(({ doc }) => {
 *   if (started) return
 *   started = true
 *   doc.addEventListener('click', handleGlobalClick)
 * })
 * ```
 *
 * **Better for HMR-friendly state reads** — capture the signal ID, not the
 * signal object, and look up the current instance at event time:
 *
 * ```typescript
 * export const install = mountListener(({ doc }) => {
 *   doc.addEventListener('click', (e) => {
 *     const sig = lookup('calculator.num1')
 *     if (sig && sig.__kind === 'signal') sig.set('')
 *   })
 * })
 * ```
 *
 * On HMR, the old listener stays attached (fine) but reads from the *current*
 * signal via `lookup` — no stale references.
 *
 * **Alternative:** use `onEvent('click', action)` on a wrapper element — the
 * event listener is attached to that element once and looks up the action by
 * id at click time, so HMR action changes take effect immediately. Reserve
 * `mountListener` for window-level events (`resize`, `scroll` on window,
 * `visibilitychange`) — events that don't bubble to any element.
 */
export function mountListener<A extends any[] = [], R = void>(
  fn: (context: MountContext, ...args: A) => R,
): Action<[MountContext, ...A], R> {
  return Object.assign(fn, { __kind: 'action' as const }) as Action<[MountContext, ...A], R>
}

export type MountContext = {
  doc: Document
  win: Window
  html: HTMLElement
  body: HTMLElement
  el: Element
}
