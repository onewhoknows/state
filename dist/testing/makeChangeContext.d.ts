import type { ChangeContext } from '../types.ts';
/**
 * Build a complete `ChangeContext` with sensible jsdom defaults. Any field
 * can be overridden. Requires a DOM environment.
 */
export declare function makeChangeContext<E extends Element = Element, R = unknown, A extends Record<string, unknown> = Record<string, unknown>>(overrides?: {
    el?: E;
    feEachItem?: R;
    beArgs?: A;
}): ChangeContext<E, R, A>;
//# sourceMappingURL=makeChangeContext.d.ts.map