import type { PersistInfo } from '../../types.ts';
export declare function writePersist(info: PersistInfo, value: unknown): void;
/**
 * Commit any pending debounced writes immediately. Called from:
 *   - `visibilitychange` handler when the tab becomes hidden (navigation,
 *     tab close, backgrounding) — ensures writes flush before the tab is
 *     terminated
 *   - `testState()` — ensures no pending writes leak between tests
 */
export declare function flushPersistWrites(): void;
//# sourceMappingURL=writePersist.d.ts.map