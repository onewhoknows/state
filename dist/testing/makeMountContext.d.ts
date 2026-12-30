import type { MountContext } from '../types.ts';
/**
 * Build a complete `MountContext` with sensible jsdom defaults. Any field
 * can be overridden — including `doc`/`win`, which bypass the jsdom-derived
 * values for tests that want a fake Document/Window.
 */
export declare function makeMountContext<E extends Element = Element, R = unknown, A extends Record<string, unknown> = Record<string, unknown>>(overrides?: {
    el?: E;
    doc?: Document;
    win?: Window;
    feEachItem?: R;
    beArgs?: A;
}): MountContext<E, R, A>;
//# sourceMappingURL=makeMountContext.d.ts.map