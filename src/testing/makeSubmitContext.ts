// src/testing/makeSubmitContext.ts

import { vi, type Mock } from 'vitest'
import type { EventContext, EventWith } from '../types.ts'
import { makeEvent } from './makeEvent.ts'
import { makeDoc } from './makeDoc.ts'
import { makeWin } from './makeWin.ts'

/**
 * Build an EventContext for a form submit event, with spyable `preventDefault`.
 * jsdom-free — DOM context from `makeDoc()` / `makeWin()`, form el is a fake
 * unless provided.
 *
 * Common usage:
 *   eventListener<{ el: HTMLFormElement }>(({ event }) => {
 *     event.preventDefault()
 *     calculations.unshift({ ... })
 *   })
 *
 * Tested with:
 *   const { ctx, preventDefault } = makeSubmitContext<HTMLFormElement>()
 *   saveCalculation(ctx)
 *   expect(preventDefault).toHaveBeenCalled()
 */
export function makeSubmitContext<
  E extends HTMLFormElement = HTMLFormElement,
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
): {
  ctx: EventContext<E, R, A>
  event: EventWith<E>
  preventDefault: Mock
} {
  const el = overrides?.el ?? ({ tagName: 'FORM', nodeType: 1 } as unknown as E)
  const preventDefault = vi.fn()
  const event = makeEvent<E>('submit', {
    preventDefault,
    target: el,
    currentTarget: el,
  })

  const doc = overrides?.doc ?? makeDoc()
  const win = overrides?.win ?? makeWin()

  const ctx: EventContext<E, R, A> = {
    doc,
    win,
    html: doc.documentElement,
    body: doc.body,
    el,
    event,
    feEachItem: overrides?.feEachItem as R,
    beArgs: (overrides?.beArgs ?? {}) as A,
    __isEventContext: true,
  }

  return { ctx, event, preventDefault }
}
