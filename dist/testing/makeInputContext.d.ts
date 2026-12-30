import { type Mock } from 'vitest';
import type { EventContext, EventWith } from '../types.ts';
/**
 * Build an EventContext for an input event, with `event.target.value` set to
 * the given string. jsdom-free — DOM context is built from `makeDoc()` /
 * `makeWin()`, the input is a fake unless provided.
 *
 * Common usage in a state file:
 *   eventListener<{ el: HTMLInputElement }>(({ event }) => {
 *     num1.set(event.target.value)
 *   })
 *
 * Tested with:
 *   const { event } = makeInputContext<HTMLInputElement>('42')
 *   invokeListener(listener, { event })
 *   expect(num1.get()).toBe('42')
 */
export declare function makeInputContext<E extends HTMLInputElement | HTMLTextAreaElement = HTMLInputElement, R = unknown, A extends Record<string, unknown> = Record<string, unknown>>(value: string, overrides?: {
    el?: E;
    doc?: Document;
    win?: Window;
    feEachItem?: R;
    beArgs?: A;
}): {
    ctx: EventContext<E, R, A>;
    event: EventWith<E>;
    input: E;
    preventDefault: Mock;
};
//# sourceMappingURL=makeInputContext.d.ts.map