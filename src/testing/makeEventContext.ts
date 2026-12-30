// src/testing/makeEventContext.ts

import type { EventContext, EventWith } from '../types.ts'
import { makeDomContext } from '../fe/makeDomContext.ts'
import { makeEvent } from './makeEvent.ts'

/**
 * Build a complete `EventContext` with sensible jsdom defaults. Any field
 * can be overridden — including `doc`/`win`, which bypass the jsdom-derived
 * values for tests that want a fake Document/Window.
 */
export function makeEventContext<
  E extends Element = Element,
  R = unknown,
  A extends Record<string, unknown> = Record<string, unknown>,
>(
  overrides?: {
    el?: E
    event?: EventWith<E>
    doc?: Document
    win?: Window
    feEachItem?: R
    beArgs?: A
  },
): EventContext<E, R, A> {
  const el = overrides?.el ?? (document.createElement('div') as unknown as E)
  const dom = makeDomContext(el)
  const doc = overrides?.doc ?? dom.doc
  const win = overrides?.win ?? dom.win
  return {
    doc,
    win,
    html: doc.documentElement,
    body: doc.body,
    el,
    event: overrides?.event ?? makeEvent<E>(),
    feEachItem: (overrides?.feEachItem ?? undefined) as R,
    beArgs: (overrides?.beArgs ?? {}) as A,
    __isEventContext: true,
  }
}
