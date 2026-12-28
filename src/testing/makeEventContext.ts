import type { EventContext, EventWith } from '../types.ts'
import { makeDomContext } from '../fe/makeDomContext.ts'
import { makeEvent } from './makeEvent.ts'

/**
 * Build a complete `EventContext` with sensible jsdom defaults. Any field
 * can be overridden. Requires a DOM environment (jsdom).
 */
export function makeEventContext<
  E extends Element = Element,
  R = unknown,
  A extends Record<string, unknown> = Record<string, unknown>,
>(
  overrides?: {
    el?: E
    event?: EventWith<E>
    feEachItem?: R
    beArgs?: A
  },
): EventContext<E, R, A> {
  const el = overrides?.el ?? (document.createElement('div') as unknown as E)
  const dom = makeDomContext(el)
  return {
    doc: dom.doc,
    win: dom.win,
    html: dom.html,
    body: dom.body,
    el,
    event: overrides?.event ?? makeEvent<E>(),
    feEachItem: (overrides?.feEachItem ?? undefined) as R,
    beArgs: (overrides?.beArgs ?? {}) as A,
    __isEventContext: true,
  }
}
