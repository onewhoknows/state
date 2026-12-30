import { type Mock } from 'vitest';
import type { EventContext, EventWith } from '../types.ts';
/**
 * Build an EventContext for a click event, with spyable `preventDefault` and
 * `stopPropagation`. The event's `target` and `currentTarget` point at the
 * element. jsdom-free — DOM context is built from `makeDoc()` and
 * `makeWin()`, and the element defaults to a fake button.
 *
 * Two usage patterns:
 *
 *   // Direct call — pass the whole ctx to a listener
 *   const { ctx, preventDefault } = makeClickContext<HTMLButtonElement>()
 *   myListener(ctx)
 *   expect(preventDefault).toHaveBeenCalled()
 *
 *   // Via invokeListener — pass just the event (keeps type inference)
 *   const { event, preventDefault } = makeClickContext<HTMLButtonElement>()
 *   invokeListener(myListener, { event })
 *   expect(preventDefault).toHaveBeenCalled()
 */
export declare function makeClickContext<E extends Element = Element, R = unknown, A extends Record<string, unknown> = Record<string, unknown>>(overrides?: {
    el?: E;
    doc?: Document;
    win?: Window;
    feEachItem?: R;
    beArgs?: A;
}): {
    ctx: EventContext<E, R, A>;
    event: EventWith<E>;
    preventDefault: Mock;
    stopPropagation: Mock;
};
//# sourceMappingURL=makeClickContext.d.ts.map