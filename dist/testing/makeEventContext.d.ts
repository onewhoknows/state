import type { EventContext, EventWith } from '../types.ts';
/**
 * Build a complete `EventContext` with sensible jsdom defaults. Any field
 * can be overridden — including `doc`/`win`, which bypass the jsdom-derived
 * values for tests that want a fake Document/Window.
 */
export declare function makeEventContext<E extends Element = Element, R = unknown, A extends Record<string, unknown> = Record<string, unknown>>(overrides?: {
    el?: E;
    event?: EventWith<E>;
    doc?: Document;
    win?: Window;
    feEachItem?: R;
    beArgs?: A;
}): EventContext<E, R, A>;
//# sourceMappingURL=makeEventContext.d.ts.map