import type { ChangeContext } from '../types.ts';
/**
 * Build a complete `ChangeContext` with sensible jsdom defaults. Any field
 * can be overridden — including `doc`/`win`, which bypass the jsdom-derived
 * values for tests that want a fake Document/Window from `makeDoc`/`makeWin`.
 */
export declare function makeChangeContext<E extends Element = Element, R = unknown, A extends Record<string, unknown> = Record<string, unknown>>(overrides?: {
    el?: E;
    doc?: Document;
    win?: Window;
    feEachItem?: R;
    beArgs?: A;
}): ChangeContext<E, R, A>;
//# sourceMappingURL=makeChangeContext.d.ts.map