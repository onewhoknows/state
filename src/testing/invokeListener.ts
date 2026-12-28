import type { Action, EventContext, EachItemAccessor, EventWith } from '../types.ts'
import { makeEventContext } from './makeEventContext.ts'
import { makeEachItem } from './makeEachItem.ts'

type ContextOf<A> = A extends Action<[infer C], any> ? C : never
type EachItemOf<A> = ContextOf<A> extends { feEachItem: infer R } ? R : never
type BeArgsOf<A> = ContextOf<A> extends { beArgs: infer B } ? B : never

/** If the listener's `feEachItem` is an accessor, accept either the raw item
 * (auto-wrapped) or an explicit accessor (passes through). */
type EachItemInput<A> =
  EachItemOf<A> extends EachItemAccessor<infer T>
  ? T | EachItemAccessor<T>
  : EachItemOf<A>

/**
 * Invoke an `eventListener` directly with type-checked `beArgs` and
 * `feEachItem`. The listener's spec drives inference:
 *   - `beArgs` is validated against the listener's declared beArgs shape
 *   - `feEachItem` accepts a raw item (auto-wrapped via makeEachItem) OR
 *     an explicit accessor (passed through; `index` overrides nothing)
 *
 * Returns the built context so tests can inspect it.
 */
export function invokeListener<
  E extends Element = Element,
  A extends Action<[EventContext<E, any, any>], void> = Action<[EventContext<E, any, any>], void>,
>(
  listener: A,
  overrides?: {
    feEachItem?: EachItemInput<A>
    index?: number
    beArgs?: BeArgsOf<A>
    event?: EventWith<E>
    el?: E
  },
): ContextOf<A> {
  let feEachItem: unknown = undefined
  if (overrides?.feEachItem !== undefined) {
    if (typeof overrides.feEachItem === 'function') {
      feEachItem = overrides.feEachItem
    } else {
      const item = overrides.feEachItem as Record<string, unknown>
      const keyValue = item.id !== undefined ? String(item.id) : '__KEY__'
      feEachItem = makeEachItem(keyValue, overrides.feEachItem, overrides.index ?? 0)
    }
  }

  const ctx = makeEventContext<E, any, any>({
    el: overrides?.el,
    event: overrides?.event,
    feEachItem,
    beArgs: overrides?.beArgs,
  })
    ; (listener as Action<[EventContext<E, any, any>], void>)(ctx)
  return ctx as ContextOf<A>
}
