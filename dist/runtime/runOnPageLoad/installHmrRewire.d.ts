/**
 * Dev-only re-wire observer. Watches for element additions (wired) and
 * removals from each-wrappers (state-vs-DOM sync check → possibly re-wire
 * + re-apply state).
 *
 * Idempotent — the first call installs the observer; subsequent calls
 * no-op. `hot` defaults to `import.meta.hot`, so production builds (where
 * it's undefined) skip the observer entirely.
 *
 * Exported with an explicit `hot` param for testing — production callers
 * don't need to pass it (the default reads `import.meta.hot`).
 */
export declare function installHmrRewire(hot?: unknown): void;
//# sourceMappingURL=installHmrRewire.d.ts.map