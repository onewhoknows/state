import type { StateNode } from '../../types.ts';
/**
 * Vitest matcher: assert the wrapper carries `data-state-each` + `data-state-key`
 * matching expected `{ list, key }`. Partial match — extra keys ignored.
 */
export declare function toHaveEach(this: any, received: StateNode, expected: unknown): {
    pass: boolean;
    message: () => string;
};
//# sourceMappingURL=toHaveEach.d.ts.map