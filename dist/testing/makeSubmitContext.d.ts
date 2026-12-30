import { type Mock } from 'vitest';
import type { EventContext, EventWith } from '../types.ts';
/**
 * Build an EventContext for a form submit event, with spyable `preventDefault`.
 * jsdom-free — DOM context from `makeDoc()` / `makeWin()`, form el is a fake
 * unless provided.
 *
 * Common usage:
 *   eventListener<{ el: HTMLFormElement }>(({ event }) => {
 *     event.preventDefault()
 *     calculations.unshift({ ... })
 *   })
 *
 * Tested with:
 *   const { ctx, preventDefault } = makeSubmitContext<HTMLFormElement>()
 *   saveCalculation(ctx)
 *   expect(preventDefault).toHaveBeenCalled()
 */
export declare function makeSubmitContext<E extends HTMLFormElement = HTMLFormElement, R = unknown, A extends Record<string, unknown> = Record<string, unknown>>(overrides?: {
    el?: E;
    doc?: Document;
    win?: Window;
    feEachItem?: R;
    beArgs?: A;
}): {
    ctx: EventContext<E, R, A>;
    event: EventWith<E>;
    preventDefault: Mock;
};
//# sourceMappingURL=makeSubmitContext.d.ts.map