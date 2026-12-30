// src/testing/invokeMountListener.ts

import type { Action, MountContext, EachItemAccessor } from '../types.ts'
import { makeMountContext } from './makeMountContext.ts'
import { makeEachItem } from './makeEachItem.ts'

type ContextOf<A> = A extends Action<[infer C], any> ? C : never
type EachItemOf<A> = ContextOf<A> extends { feEachItem: infer R } ? R : never
type BeArgsOf<A> = ContextOf<A> extends { beArgs: infer B } ? B : never
type EachItemInput<A> =
  EachItemOf<A> extends EachItemAccessor<infer T>
  ? T | EachItemAccessor<T>
  : EachItemOf<A>

/**
 * Invoke a `mountListener` directly with type-checked args. `doc` and `win`
 * let tests inject fakes from `makeDoc()` / `makeWin()`.
 */
export function invokeMountListener<
  E extends Element = Element,
  A extends Action<[MountContext<E, any, any>], void> = Action<[MountContext<E, any, any>], void>,
>(
  listener: A,
  overrides?: {
    feEachItem?: EachItemInput<A>
    index?: number
    beArgs?: BeArgsOf<A>
    el?: E
    doc?: Document
    win?: Window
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

  const ctx = makeMountContext<E, any, any>({
    el: overrides?.el,
    doc: overrides?.doc,
    win: overrides?.win,
    feEachItem,
    beArgs: overrides?.beArgs,
  })
    ; (listener as Action<[MountContext<E, any, any>], void>)(ctx)
  return ctx as ContextOf<A>
}
