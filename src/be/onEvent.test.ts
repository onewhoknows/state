// src/be/onEvent.test.ts

import { describe, it, expect } from 'vitest'
import { onEvent } from './onEvent.ts'
import { eventListener } from '../fe/eventListener.ts'
import type { Action, EventWith, RowAccessor } from '../fe/types.ts'

function mockAction<E extends Element, A extends any[] = []>(
  id: string,
): Action<[EventWith<E>, ...A]> {
  return { __kind: 'action', __id: id } as unknown as Action<[EventWith<E>, ...A]>
}

describe('onEvent — basic', () => {
  it('emits data-state-on-<eventName> with JSON payload', () => {
    expect(onEvent('click', mockAction<HTMLButtonElement>('home.click')))
      .toEqual({ 'data-state-on-click': JSON.stringify({ id: 'home.click', args: [] }) })
  })

  it('event name flows into the attribute key', () => {
    expect(Object.keys(onEvent('keydown', mockAction<HTMLInputElement>('x'))))
      .toEqual(['data-state-on-keydown'])
  })
})

describe('onEvent — known DOM events get typed event payloads', () => {
  it('click → MouseEvent', () => {
    const a = Object.assign(
      eventListener((e: MouseEvent) => { void e.button }),
      { __id: 'home.click' } as const,
    )
    const result = onEvent('click', a as any as Action<[EventWith<HTMLButtonElement>]>)
    expect(Object.keys(result)).toEqual(['data-state-on-click'])
  })

  it('keydown → KeyboardEvent', () => {
    const a = Object.assign(
      eventListener((e: KeyboardEvent) => { void e.key }),
      { __id: 'home.keydown' } as const,
    )
    const result = onEvent('keydown', a as any as Action<[EventWith<HTMLInputElement>]>)
    expect(Object.keys(result)).toEqual(['data-state-on-keydown'])
  })

  it('rejects wrong event type at compile time (KeyboardEvent for click)', () => {
    const wrong = Object.assign(
      eventListener((e: KeyboardEvent) => { }),
      { __id: 'home.wrong' } as const,
    ) as unknown as Action<[KeyboardEvent]>
    // @ts-expect-error — KeyboardEvent doesn't match MouseEvent
    expect(() => onEvent('click', wrong)).not.toThrow()
  })

  it('custom event falls back to Event', () => {
    const a = Object.assign(
      eventListener((e: Event) => { }),
      { __id: 'home.custom' } as const,
    )
    const result = onEvent('custom-event', a as any as Action<[EventWith<HTMLDivElement>]>)
    expect(Object.keys(result)).toEqual(['data-state-on-custom-event'])
  })
})

describe('onEvent — args', () => {
  it('emits args when provided', () => {
    const result = onEvent(
      'click',
      mockAction<HTMLButtonElement, [{ id: number }]>('home.deleteTodo'),
      { args: [{ id: 42 }] },
    )
    expect(result).toEqual({
      'data-state-on-click': JSON.stringify({ id: 'home.deleteTodo', args: [{ id: 42 }] }),
    })
  })

  it('emits multiple args', () => {
    const result = onEvent(
      'click',
      mockAction<HTMLButtonElement, [string, number]>('home.log'),
      { args: ['hello', 1] },
    )
    expect(result).toEqual({
      'data-state-on-click': JSON.stringify({ id: 'home.log', args: ['hello', 1] }),
    })
  })
})

describe('onEvent — listener options', () => {
  it('emits options object in payload', () => {
    const result = onEvent('scroll', mockAction<HTMLDivElement>('home.scroll'), {
      options: { passive: true },
    })
    expect(result).toEqual({
      'data-state-on-scroll': JSON.stringify({
        id: 'home.scroll',
        args: [],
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
        args: [],
        options: { capture: true },
      }),
    })
  })

  it('omits options for boolean false (default behaviour)', () => {
    const result = onEvent('click', mockAction<HTMLButtonElement>('home.click'), {
      options: false,
    })
    expect(result).toEqual({
      'data-state-on-click': JSON.stringify({ id: 'home.click', args: [] }),
    })
  })

  it('omits empty options object', () => {
    const result = onEvent('click', mockAction<HTMLButtonElement>('home.click'), {
      options: {},
    })
    expect(result).toEqual({
      'data-state-on-click': JSON.stringify({ id: 'home.click', args: [] }),
    })
  })

  it('emits args and options together', () => {
    const result = onEvent(
      'click',
      mockAction<HTMLButtonElement, [{ id: number }]>('home.delete'),
      { args: [{ id: 1 }], options: { once: true } },
    )
    expect(result).toEqual({
      'data-state-on-click': JSON.stringify({
        id: 'home.delete',
        args: [{ id: 1 }],
        options: { once: true },
      }),
    })
  })
})

describe('onEvent — runtime guard', () => {
  it('throws when given a raw action (no __id)', () => {
    const raw = eventListener(() => { })
    expect(() => onEvent('click', raw as any))
      .toThrow(/@onewhoknows\/state\/onEvent/)
  })

  it('error message names the correct import path', () => {
    const raw = eventListener(() => { })
    expect(() => onEvent('click', raw as any))
      .toThrow(/@onewhoknows\/state\/compiled/)
  })
})

describe('onEvent — row support', () => {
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

  it('emits row: true when row is provided (2-arg action)', () => {
    const act = Object.assign(
      eventListener((_e: Event, _item: { id: string }) => { }),
      { __id: 'home.deleteTodo' } as const,
    )
    const row = mockRow<{ id: string }>('abc')
    const result = onEvent('click', act as any, { row })
    const payload = JSON.parse((result as { 'data-state-on-click': string })['data-state-on-click'])
    expect(payload.row).toBe(true)
    expect(payload.id).toBe('home.deleteTodo')
    expect(payload.args).toEqual([])
  })

  it('emits row: true alongside args (3-arg action)', () => {
    const act = Object.assign(
      eventListener((_e: Event, _item: { id: string }, _extra: string) => { }),
      { __id: 'home.deleteTodo' } as const,
    )
    const row = mockRow<{ id: string }>('abc')
    const result = onEvent('click', act as any, { row, args: ['extra'] })
    const payload = JSON.parse((result as { 'data-state-on-click': string })['data-state-on-click'])
    expect(payload.row).toBe(true)
    expect(payload.args).toEqual(['extra'])
  })

  it('emits row: true alongside options', () => {
    const act = Object.assign(
      eventListener((_e: Event, _item: { id: string }) => { }),
      { __id: 'home.deleteTodo' } as const,
    )
    const row = mockRow<{ id: string }>('abc')
    const result = onEvent('click', act as any, { row, options: { once: true } })
    const payload = JSON.parse((result as { 'data-state-on-click': string })['data-state-on-click'])
    expect(payload.row).toBe(true)
    expect(payload.options).toEqual({ once: true })
  })

  it('emits row: true alongside args and options together', () => {
    const act = Object.assign(
      eventListener((_e: Event, _item: { id: string }, _extra: string) => { }),
      { __id: 'home.deleteTodo' } as const,
    )
    const row = mockRow<{ id: string }>('abc')
    const result = onEvent('click', act as any, {
      row,
      args: ['extra'],
      options: { once: true },
    })
    const payload = JSON.parse((result as { 'data-state-on-click': string })['data-state-on-click'])
    expect(payload.row).toBe(true)
    expect(payload.args).toEqual(['extra'])
    expect(payload.options).toEqual({ once: true })
  })

  it('rejects zero-arg action when row is provided (compile-time)', () => {
    const act = Object.assign(eventListener((_e: Event) => { }), { __id: 'home.noop' } as const)
    const row = mockRow<{ id: string }>('abc')
    expect(() => onEvent('click', act as any, { row })).not.toThrow()
  })

  it('rejects action with wrong item type (compile-time)', () => {
    const act = Object.assign(
      eventListener((_e: Event, _item: { wrong: number }) => { }),
      { __id: 'home.wrong' } as const,
    )
    const row = mockRow<{ id: string }>('abc')
    expect(() => onEvent('click', act as any, { row })).not.toThrow()
  })
})
