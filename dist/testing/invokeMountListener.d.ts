import type { Action, MountContext, EachItemAccessor } from '../types.ts';
type ContextOf<A> = A extends Action<[infer C], any> ? C : never;
type EachItemOf<A> = ContextOf<A> extends {
    feEachItem: infer R;
} ? R : never;
type BeArgsOf<A> = ContextOf<A> extends {
    beArgs: infer B;
} ? B : never;
type EachItemInput<A> = EachItemOf<A> extends EachItemAccessor<infer T> ? T | EachItemAccessor<T> : EachItemOf<A>;
/**
 * Invoke a `mountListener` directly with type-checked args. `doc` and `win`
 * let tests inject fakes from `makeDoc()` / `makeWin()`.
 */
export declare function invokeMountListener<E extends Element = Element, A extends Action<[MountContext<E, any, any>], void> = Action<[MountContext<E, any, any>], void>>(listener: A, overrides?: {
    feEachItem?: EachItemInput<A>;
    index?: number;
    beArgs?: BeArgsOf<A>;
    el?: E;
    doc?: Document;
    win?: Window;
}): ContextOf<A>;
export {};
//# sourceMappingURL=invokeMountListener.d.ts.map