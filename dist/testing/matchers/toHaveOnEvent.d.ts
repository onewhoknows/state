import type { StateNode } from '../../types.ts';
/**
 * Vitest matcher: assert the element carries a `data-state-on-<eventName>`
 * attribute whose parsed payload matches `expected`.
 *
 * `expected` forms:
 *   - `string` — shorthand for `{ id: expected }` (matches any payload with
 *     that action id, ignoring beArgs/options/feEachItem)
 *   - partial payload object — every specified key must match
 *   - asymmetric matcher — `expect.objectContaining({ ... })` etc.
 */
export declare function toHaveOnEvent(this: any, received: StateNode, eventName: string, expected: unknown): {
    pass: boolean;
    message: () => string;
};
//# sourceMappingURL=toHaveOnEvent.d.ts.map