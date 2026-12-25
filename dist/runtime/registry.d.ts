import type { Signal, Computed, Action } from '../types.ts';
export type StateValue = Signal<any> | Computed<any> | Action<any>;
/**
 * Register every state value from a compiled proxy.
 * Reads each value's `__id` — skips values without one (raw signals, non-state exports).
 *
 * Called automatically by the generated `.state/<base>.ts` proxy at module load.
 */
export declare function register(state: Record<string, StateValue>): void;
/** Look up a state value by its `__id`. Returns undefined if not registered. */
export declare function lookup(id: string): StateValue | undefined;
/** Clear the registry. For tests. */
export declare function clearRegistry(): void;
export declare function entries(): [string, StateValue][];
export declare function unregister(id: string): void;
//# sourceMappingURL=registry.d.ts.map