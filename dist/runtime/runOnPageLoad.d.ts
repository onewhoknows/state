export declare function runOnPageLoad(): Promise<void>;
/**
 * Dev-only re-wire observer. Idempotent — the first call installs the
 * observer, subsequent calls no-op. `hot` defaults to `import.meta.hot`,
 * so in production builds (where it's undefined) this is a fast no-op.
 *
 * Exported with an explicit `hot` param for testing — production callers
 * don't need to pass it (the default reads `import.meta.hot`).
 */
export declare function installHmrRewire(hot?: unknown): void;
export declare function stopHmrRewire(): void;
//# sourceMappingURL=runOnPageLoad.d.ts.map