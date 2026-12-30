/**
 * Dev-only re-wire observer.
 *
 * Watches three HMR signals:
 *   1. childList additions — fresh subtrees from an HMR swap (or app-driven
 *      inserts) — wired via wireTree
 *   2. childList removals from each-wrappers — if state is now out of sync
 *      with the DOM, re-wire the wrapper (reconcile restores rows)
 *   3. attribute removals of `data-state-wired` — hot-reload's server-vs-
 *      client attribute diff strips this marker (server HTML doesn't carry
 *      it). Detecting the removal is our signal that the HMR cycle ran a
 *      document-wide attribute diff; state-driven attributes (like `hidden`
 *      from data-state-attribute) were likely stripped too — reapplyState
 *      restores them without touching listeners or subscriptions.
 *
 * After reapplyState, stripped elements are **re-marked** so the next HMR
 * can detect them being stripped again. Without this, the second+ HMR cycle
 * sees no marker-removal mutations (already gone) and reapplyState never
 * runs — leaving state-driven attributes like `hidden` stuck in their
 * server-default (absent) state.
 *
 * Idempotent — the first call installs the observer, subsequent calls no-op.
 * `hot` defaults to `import.meta.hot` (undefined in production → no observer).
 */
export declare function installHmrRewire(hot?: unknown): void;
//# sourceMappingURL=installHmrRewire.d.ts.map