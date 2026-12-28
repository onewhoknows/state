import type { ChangeContext } from '../types.ts'
import { makeDomContext } from '../fe/makeDomContext.ts'

/**
 * Build a complete `ChangeContext` with sensible jsdom defaults. Any field
 * can be overridden. Requires a DOM environment.
 */
export function makeChangeContext<
  E extends Element = Element,
  R = unknown,
  A extends Record<string, unknown> = Record<string, unknown>,
>(
  overrides?: {
    el?: E
    feEachItem?: R
    beArgs?: A
  },
): ChangeContext<E, R, A> {
  const el = overrides?.el ?? (document.createElement('div') as unknown as E)
  const dom = makeDomContext(el)
  return {
    doc: dom.doc,
    win: dom.win,
    html: dom.html,
    body: dom.body,
    el,
    feEachItem: (overrides?.feEachItem ?? undefined) as R,
    beArgs: (overrides?.beArgs ?? {}) as A,
    __isChangeContext: true,
  }
}
