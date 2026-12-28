import type { StateNode } from '../../types.ts';
/**
 * Vitest matcher: assert `data-state-on-change` payload matches expected.
 * Accepts an ActionRef directly (normalized to `{ id: action.__id }`) or a
 * payload object. Nested ActionRefs are handled by `matchesPayload`.
 */
export declare function toHaveOnChange(this: any, received: StateNode, expected: unknown): {
    pass: boolean;
    message: () => string;
};
//# sourceMappingURL=toHaveOnChange.d.ts.map