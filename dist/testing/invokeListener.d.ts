import type { Action, EventContext, EachItemAccessor, EventWith } from '../types.ts';
type ContextOf<A> = A extends Action<[infer C], any> ? C : never;
type EachItemOf<A> = ContextOf<A> extends {
    feEachItem: infer R;
} ? R : never;
type BeArgsOf<A> = ContextOf<A> extends {
    beArgs: infer B;
} ? B : never;
/** If the listener's `feEachItem` is an accessor, accept either the raw item
 * (auto-wrapped) or an explicit accessor (passes through). */
type EachItemInput<A> = EachItemOf<A> extends EachItemAccessor<infer T> ? T | EachItemAccessor<T> : EachItemOf<A>;
/**
 * Invoke an `eventListener` directly with type-checked `beArgs` and
 * `feEachItem`. The listener's spec drives inference:
 *   - `beArgs` is validated against the listener's declared beArgs shape
 *   - `feEachItem` accepts a raw item (auto-wrapped via makeEachItem) OR
 *     an explicit accessor (passed through; `index` overrides nothing)
 *
 * Returns the built context so tests can inspect it.
 */
export declare function invokeListener<E extends Element = Element, A extends Action<[EventContext<E, any, any>], void> = Action<[EventContext<E, any, any>], void>>(listener: A, overrides?: {
    feEachItem?: EachItemInput<A>;
    index?: number;
    beArgs?: BeArgsOf<A>;
    event?: EventWith<E>;
    el?: E;
}): ContextOf<A>;
export {};
//# sourceMappingURL=invokeListener.d.ts.map