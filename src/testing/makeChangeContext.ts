// src/testing/makeChangeContext.ts

import type { ChangeContext } from '../types.ts'
import { makeDomContext } from '../fe/makeDomContext.ts'

/**
 * Build a complete `ChangeContext` with sensible jsdom defaults. Any field
 * can be overridden — including `doc`/`win`, which bypass the jsdom-derived
 * values for tests that want a fake Document/Window from `makeDoc`/`makeWin`.
 */
export function makeChangeContext<
  E extends Element = Element,
  R = unknown,
  A extends Record<string, unknown> = Record<string, unknown>,
>(
  overrides?: {
    el?: E
    doc?: Document
    win?: Window
    feEachItem?: R
    beArgs?: A
  },
): ChangeContext<E, R, A> {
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
    feEachItem: (overrides?.feEachItem ?? undefined) as R,
    beArgs: (overrides?.beArgs ?? {}) as A,
    __isChangeContext: true,
  }
}
