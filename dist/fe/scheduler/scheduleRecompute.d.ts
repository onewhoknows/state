import type { ComputedInternal } from './state.ts';
/**
 * Queue a computed for recompute on the next flush. Idempotent — adding the
 * same computed twice yields one entry (Set semantics).
 */
export declare function scheduleRecompute(c: ComputedInternal): void;
//# sourceMappingURL=scheduleRecompute.d.ts.map