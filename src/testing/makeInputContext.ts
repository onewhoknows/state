// src/testing/makeInputContext.ts

import { vi, type Mock } from 'vitest'
import type { EventContext, EventWith } from '../types.ts'
import { makeEvent } from './makeEvent.ts'
import { makeDoc } from './makeDoc.ts'
import { makeWin } from './makeWin.ts'

/**
 * Build an EventContext for an input event, with `event.target.value` set to
 * the given string. jsdom-free — DOM context is built from `makeDoc()` /
 * `makeWin()`, the input is a fake unless provided.
 *
 * Common usage in a state file:
 *   eventListener<{ el: HTMLInputElement }>(({ event }) => {
 *     num1.set(event.target.value)
 *   })
 *
 * Tested with:
 *   const { event } = makeInputContext<HTMLInputElement>('42')
 *   invokeListener(listener, { event })
 *   expect(num1.get()).toBe('42')
 */
export function makeInputContext<
  E extends HTMLInputElement | HTMLTextAreaElement = HTMLInputElement,
  R = unknown,
  A extends Record<string, unknown> = Record<string, unknown>,
>(
  value: string,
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
  input: E
  preventDefault: Mock
} {
  const input: E = overrides?.el ?? ({ tagName: 'INPUT', nodeType: 1, value } as unknown as E)
    // Ensure the value is set (works for both fakes and real DOM inputs)
    ; (input as { value: string }).value = value

  const preventDefault = vi.fn()
  const event = makeEvent<E>('input', {
    preventDefault,
    target: input,
    currentTarget: input,
  })

  const doc = overrides?.doc ?? makeDoc()
  const win = overrides?.win ?? makeWin()

  const ctx: EventContext<E, R, A> = {
    doc,
    win,
    html: doc.documentElement,
    body: doc.body,
    el: input,
    event,
    feEachItem: overrides?.feEachItem as R,
    beArgs: (overrides?.beArgs ?? {}) as A,
    __isEventContext: true,
  }

  return { ctx, event, input, preventDefault }
}
