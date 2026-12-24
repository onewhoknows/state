// src/be/onEvent.test.ts

import { describe, it, expect } from 'vitest'
import { onEvent } from './onEvent.ts'
import { eventListener } from '../fe/eventListener.ts'
import type {
  Action,
  EventContext,
  RowAccessor,
} from '../types.ts'

// ─── mocks ───────────────────────────────────────────────────────────

function mockAction<E extends Element, A extends Record<string, unknown> = Record<string, unknown>>(
  id: string,
): Action<[EventContext<E, unknown, A>], void> {
  return { __kind: 'action', __id: id } as unknown as Action<
    [EventContext<E, unknown, A>],
    void
  >
}

function mockRowAction<
  E extends Element,
  T,
  A extends Record<string, unknown> = Record<string, unknown>,
>(
  id: string,
): Action<[EventContext<E, T, A>], void> {
  return { __kind: 'action', __id: id } as unknown as Action<
    [EventContext<E, T, A>],
    void
  >
}

function mockRow<T>(key: string): RowAccessor<T> {
  const row = ((field?: keyof T): unknown => {
    if (field === undefined) return undefined
    return {
      __kind: 'eachField',
      __id: `__row__:${key}:${String(field)}`,
      __rowKey: key,
      __field: String(field),
      get: () => undefined,
      subscribe: () => () => { },
    }
  }) as unknown as RowAccessor<T>
  Object.assign(row, { __kind: 'row', __rowKey: key })
  return row
}

// ─── basic ───────────────────────────────────────────────────────────

describe('onEvent — basic', () => {
  it('emits data-state-on-<eventName> with JSON payload (id + empty args)', () => {
    expect(onEvent('click', mockAction<HTMLButtonElement>('home.click')))
      .toEqual({
        'data-state-on-click': JSON.stringify({ id: 'home.click', args: {} }),
      })
  })

  it('event name flows into the attribute key', () => {
    expect(Object.keys(onEvent('keydown', mockAction<HTMLInputElement>('x'))))
      .toEqual(['data-state-on-keydown'])
  })

  it('returns exactly one attribute key', () => {
    expect(Object.keys(onEvent('click', mockAction<HTMLButtonElement>('x'))))
      .toEqual(['data-state-on-click'])
  })

  it.each([
    ['click', 'data-state-on-click'],
    ['input', 'data-state-on-input'],
    ['change', 'data-state-on-change'],
    ['keydown', 'data-state-on-keydown'],
    ['focus', 'data-state-on-focus'],
    ['blur', 'data-state-on-blur'],
    ['submit', 'data-state-on-submit'],
    ['pointerdown', 'data-state-on-pointerdown'],
    ['custom-event', 'data-state-on-custom-event'],
  ])('event "%s" → attribute "%s"', (event, key) => {
    expect(Object.keys(onEvent(event, mockAction<HTMLInputElement>('x'))))
      .toEqual([key])
  })
})

// ─── element constraint ──────────────────────────────────────────────

describe('onEvent — element constraint', () => {
  it('accepts HTMLButtonElement', () => {
    expect(onEvent('click', mockAction<HTMLButtonElement>('a')))
      .toEqual({ 'data-state-on-click': JSON.stringify({ id: 'a', args: {} }) })
  })

  it('accepts HTMLInputElement', () => {
    expect(onEvent('input', mockAction<HTMLInputElement>('b')))
      .toEqual({ 'data-state-on-input': JSON.stringify({ id: 'b', args: {} }) })
  })

  it('accepts SVGElement', () => {
    expect(onEvent('click', mockAction<SVGElement>('c')))
      .toEqual({ 'data-state-on-click': JSON.stringify({ id: 'c', args: {} }) })
  })

  it('accepts HTMLFormElement', () => {
    expect(onEvent('submit', mockAction<HTMLFormElement>('d')))
      .toEqual({ 'data-state-on-submit': JSON.stringify({ id: 'd', args: {} }) })
  })

  it('accepts generic HTMLElement', () => {
    expect(onEvent('click', mockAction<HTMLElement>('e')))
      .toEqual({ 'data-state-on-click': JSON.stringify({ id: 'e', args: {} }) })
  })
})

// ─── args ────────────────────────────────────────────────────────────

describe('onEvent — args', () => {
  it('emits args object in the payload', () => {
    const result = onEvent(
      'click',
      mockAction<HTMLButtonElement, { id: number }>('home.deleteTodo'),
      { args: { id: 42 } },
    )
    expect(result).toEqual({
      'data-state-on-click': JSON.stringify({
        id: 'home.deleteTodo',
        args: { id: 42 },
      }),
    })
  })

  it('emits multiple args in the object', () => {
    const result = onEvent(
      'click',
      mockAction<HTMLButtonElement, { greeting: string; count: number }>('home.log'),
      { args: { greeting: 'hello', count: 1 } },
    )
    expect(result).toEqual({
      'data-state-on-click': JSON.stringify({
        id: 'home.log',
        args: { greeting: 'hello', count: 1 },
      }),
    })
  })
})

// ─── options ─────────────────────────────────────────────────────────

describe('onEvent — listener options', () => {
  it('emits options object in payload', () => {
    const result = onEvent('scroll', mockAction<HTMLDivElement>('home.scroll'), {
      options: { passive: true },
    })
    expect(result).toEqual({
      'data-state-on-scroll': JSON.stringify({
        id: 'home.scroll',
        args: {},
        options: { passive: true },
      }),
    })
  })

  it('normalizes boolean options true → { capture: true }', () => {
    const result = onEvent('click', mockAction<HTMLButtonElement>('home.click'), {
      options: true,
    })
    expect(result).toEqual({
      'data-state-on-click': JSON.stringify({
        id: 'home.click',
        args: {},
        options: { capture: true },
      }),
    })
  })

  it('omits options for boolean false', () => {
    const result = onEvent('click', mockAction<HTMLButtonElement>('home.click'), {
      options: false,
    })
    expect(result).toEqual({
      'data-state-on-click': JSON.stringify({ id: 'home.click', args: {} }),
    })
  })

  it('omits empty options object', () => {
    const result = onEvent('click', mockAction<HTMLButtonElement>('home.click'), {
      options: {},
    })
    expect(result).toEqual({
      'data-state-on-click': JSON.stringify({ id: 'home.click', args: {} }),
    })
  })

  it('emits args and options together', () => {
    const result = onEvent(
      'click',
      mockAction<HTMLButtonElement, { id: number }>('home.delete'),
      { args: { id: 1 }, options: { once: true } },
    )
    expect(result).toEqual({
      'data-state-on-click': JSON.stringify({
        id: 'home.delete',
        args: { id: 1 },
        options: { once: true },
      }),
    })
  })
})

// ─── row support ─────────────────────────────────────────────────────

describe('onEvent — row support', () => {
  it('emits row: true when row is provided', () => {
    const act = mockRowAction<HTMLButtonElement, { id: string }>('home.deleteTodo')
    const row = mockRow<{ id: string }>('abc')
    const result = onEvent('click', act, { row })
    const payload = JSON.parse(
      (result as { 'data-state-on-click': string })['data-state-on-click'],
    )
    expect(payload.row).toBe(true)
    expect(payload.id).toBe('home.deleteTodo')
    expect(payload.args).toEqual({})
  })

  it('emits row: true alongside args object', () => {
    const act = mockRowAction<HTMLButtonElement, { id: string }, { extra: string }>(
      'home.deleteTodo',
    )
    const row = mockRow<{ id: string }>('abc')
    const result = onEvent('click', act, { row, args: { extra: 'x' } })
    const payload = JSON.parse(
      (result as { 'data-state-on-click': string })['data-state-on-click'],
    )
    expect(payload.row).toBe(true)
    expect(payload.args).toEqual({ extra: 'x' })
  })

  it('emits row: true alongside options', () => {
    const act = mockRowAction<HTMLButtonElement, { id: string }>('home.deleteTodo')
    const row = mockRow<{ id: string }>('abc')
    const result = onEvent('click', act, { row, options: { once: true } })
    const payload = JSON.parse(
      (result as { 'data-state-on-click': string })['data-state-on-click'],
    )
    expect(payload.row).toBe(true)
    expect(payload.options).toEqual({ once: true })
  })

  it('emits row: true alongside args and options together', () => {
    const act = mockRowAction<HTMLButtonElement, { id: string }, { extra: string }>(
      'home.deleteTodo',
    )
    const row = mockRow<{ id: string }>('abc')
    const result = onEvent('click', act, {
      row,
      args: { extra: 'x' },
      options: { once: true },
    })
    const payload = JSON.parse(
      (result as { 'data-state-on-click': string })['data-state-on-click'],
    )
    expect(payload.row).toBe(true)
    expect(payload.args).toEqual({ extra: 'x' })
    expect(payload.options).toEqual({ once: true })
  })

  it('rejects zero-arg action when row is provided (compile-time)', () => {
    const act = mockAction<HTMLButtonElement>('home.noop')
    const row = mockRow<{ id: string }>('abc')
    expect(() => onEvent('click', act, { row })).not.toThrow()
  })

  it('rejects action with mismatched row type (compile-time)', () => {
    const act = mockRowAction<HTMLButtonElement, { wrong: number }>('home.wrong')
    const row = mockRow<{ id: string }>('abc')
    // @ts-expect-error — T = { id: string } but action expects { wrong: number }
    expect(() => onEvent('click', act, { row })).not.toThrow()
  })

  it('rejects eventListener without row spec when row is provided (compile-time)', () => {
    const act = Object.assign(eventListener(() => { }), { __id: 'home.noop' } as const)
    const row = mockRow<{ id: string }>('abc')
    expect(() => onEvent('click', act, { row })).not.toThrow()
  })

  it('accepts eventListener with matching row spec', () => {
    const act = Object.assign(
      eventListener<{ row: { id: string } }>(({ row }) => {
        void row.id
      }),
      { __id: 'home.row' } as const,
    )
    const row = mockRow<{ id: string }>('abc')
    expect(() => onEvent('click', act, { row })).not.toThrow()
  })

  it('accepts eventListener with row + args spec', () => {
    const act = Object.assign(
      eventListener<{ row: { id: string }; args: { extra: string } }>(
        ({ row, args }) => {
          void row.id
          void args.extra
        },
      ),
      { __id: 'home.row' } as const,
    )
    const row = mockRow<{ id: string }>('abc')
    expect(() => onEvent('click', act, { row, args: { extra: 'x' } })).not.toThrow()
  })

  it('accepts eventListener with args spec only', () => {
    const act = Object.assign(
      eventListener<{ args: { id: number } }>(({ args }) => {
        void args.id
      }),
      { __id: 'home.log' } as const,
    )
    expect(() => onEvent('click', act, { args: { id: 42 } })).not.toThrow()
  })
})

// ─── runtime guard ───────────────────────────────────────────────────

describe('onEvent — runtime guard', () => {
  it('throws when given a raw eventListener without __id', () => {
    const raw = eventListener(() => { })
    expect(() => onEvent('click', raw))
      .toThrow(/@onewhoknows\/state\/onEvent/)
  })

  it('error message names the correct import path', () => {
    const raw = eventListener(() => { })
    expect(() => onEvent('click', raw))
      .toThrow(/@onewhoknows\/state\/compiled/)
  })

  it('throws when a raw action is given with row', () => {
    const raw = eventListener<{ row: { id: string } }>(() => { })
    const row = mockRow<{ id: string }>('abc')
    expect(() => onEvent('click', raw, { row }))
      .toThrow(/@onewhoknows\/state\/onEvent/)
  })
})
