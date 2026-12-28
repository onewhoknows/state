import type { StateNode } from '../../types.ts';
/**
 * Vitest matcher: assert the node carries state attributes matching the
 * expected partial map. Every key in `expected` must be present in actual
 * AND its value must match (via `matchesPayload` — supports asymmetric
 * matchers and empty-object wildcards). Extra actual attrs are ignored.
 *
 * Key-presence is enforced explicitly — a missing key fails even when the
 * expected value is `{}` (which `matchesPayload` normally treats as a
 * wildcard). This enables negative assertions:
 *
 *     expect(el).not.toHaveStateAttrs({ 'data-state-on-blur': {} })
 *
 * For exact shape (assert NO extra state attrs), use:
 *
 *     expect(getStateAttrs(el)).toEqual(exactExpected)
 */
export declare function toHaveStateAttrs(this: any, received: StateNode, expected: unknown): {
    pass: boolean;
    message: () => string;
};
//# sourceMappingURL=toHaveStateAttrs.d.ts.map