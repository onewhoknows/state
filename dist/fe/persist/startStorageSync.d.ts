export declare function startStorageSync(): void;
/**
 * Reset the internal "already started" flag — for testing only.
 * Does NOT detach existing listeners (DOM listeners aren't removable without
 * references). After reset, `startStorageSync()` will attach a fresh set on
 * top of any old ones. Old handlers read from `signalsByKey` which `testState()`
 * clears, so they're effectively no-ops in tests.
 */
export declare function resetStorageSync(): void;
//# sourceMappingURL=startStorageSync.d.ts.map