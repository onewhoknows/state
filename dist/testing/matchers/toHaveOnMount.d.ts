import type { StateNode } from '../../types.ts';
/**
 * Vitest matcher: assert `data-state-on-mount` payload matches expected.
 * Accepts an ActionRef directly (normalized to `{ id: action.__id }`) or a
 * payload object. Nested ActionRefs are handled by `matchesPayload`.
 */
export declare function toHaveOnMount(this: any, received: StateNode, expected: unknown): {
    pass: boolean;
    message: () => string;
};
//# sourceMappingURL=toHaveOnMount.d.ts.map