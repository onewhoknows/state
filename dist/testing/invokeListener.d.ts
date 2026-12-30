import type { Action, EventContext, EachItemAccessor, EventWith } from '../types.ts';
type ContextOf<A> = A extends Action<[infer C], any> ? C : never;
type EachItemOf<A> = ContextOf<A> extends {
    feEachItem: infer R;
} ? R : never;
type BeArgsOf<A> = ContextOf<A> extends {
    beArgs: infer B;
} ? B : never;
type EachItemInput<A> = EachItemOf<A> extends EachItemAccessor<infer T> ? T | EachItemAccessor<T> : EachItemOf<A>;
/**
 * Invoke an `eventListener` directly with type-checked `beArgs` and
 * `feEachItem`. `doc` and `win` let tests inject fakes from `makeDoc()` /
 * `makeWin()` — the listener receives them via `ctx.doc` / `ctx.win`
 * instead of the jsdom globals.
 */
export declare function invokeListener<E extends Element = Element, A extends Action<[EventContext<E, any, any>], void> = Action<[EventContext<E, any, any>], void>>(listener: A, overrides?: {
    feEachItem?: EachItemInput<A>;
    index?: number;
    beArgs?: BeArgsOf<A>;
    event?: EventWith<E>;
    el?: E;
    doc?: Document;
    win?: Window;
}): ContextOf<A>;
export {};
//# sourceMappingURL=invokeListener.d.ts.map