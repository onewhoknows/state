/**
 * True when the each-wrapper's internal record state matches the DOM —
 * every record's elements are still descendants of the wrapper. Returns
 * true when there's no state (nothing to check).
 *
 * Distinguishes hot-reload removals (state retained, DOM gone → false)
 * from app-driven removals (both cleared → true).
 */
export declare function stateIsInSync(wrapper: Element): boolean;
//# sourceMappingURL=stateIsInSync.d.ts.map