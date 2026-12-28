import type { MountContext } from '../types.ts';
/**
 * Build a complete `MountContext` with sensible jsdom defaults. Any field
 * can be overridden. Requires a DOM environment.
 */
export declare function makeMountContext<E extends Element = Element, R = unknown, A extends Record<string, unknown> = Record<string, unknown>>(overrides?: {
    el?: E;
    feEachItem?: R;
    beArgs?: A;
}): MountContext<E, R, A>;
//# sourceMappingURL=makeMountContext.d.ts.map