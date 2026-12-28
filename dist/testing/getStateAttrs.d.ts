import type { StateNode } from '../types.ts';
/**
 * Return all `data-state-*` and `data-each-*` attributes on a node as a flat
 * object — attribute name → parsed value. JSON-parseable values come back
 * parsed (event/change/mount/attribute payloads); string values (signal ids,
 * each keys) come back as-is.
 *
 * Wired-markers (`data-state-wired`, `data-state-on-change-wired`) are
 * excluded — they're implementation details, not user bindings.
 *
 * Useful for:
 *   - Compound assertions: `expect(getStateAttrs(el)).toEqual({ ... })` (exact)
 *   - Regression tests: `expect(getStateAttrs(el)).not.toHaveProperty('data-state-on-blur')`
 *   - Debugging: `console.log(getStateAttrs(el))`
 */
export declare function getStateAttrs(node: StateNode): Record<string, unknown>;
//# sourceMappingURL=getStateAttrs.d.ts.map