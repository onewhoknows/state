// src/be/onEvent.test.ts

import { describe, it, expect } from 'vitest'
import { onEvent } from './onEvent.ts'
import { eventListener } from '../fe/eventListener.ts'
import type {
  Action,
  EventContext,
  EachItemAccessor,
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

/**
 * Mock an action whose `feEachItem` context is `EachItemAccessor<T>` — the
 * shape real `eventListener<{ feEachItem: T }>` produces after auto-wrap.
 */
function mockChildAction<
  E extends Element,
  T,
  A extends Record<string, unknown> = Record<string, unknown>,
>(
  id: string,
): Action<[EventContext<E, EachItemAccessor<T>, A>], void> {
  return { __kind: 'action', __id: id } as unknown as Action<
    [EventContext<E, EachItemAccessor<T>, A>],
    void
  >
}

function mockFeEachItem<T>(key: string, index = 0): EachItemAccessor<T> {
  const feEachItem = ((field?: keyof T): unknown => {
    if (field === undefined) return undefined
    return {
      __kind: 'eachField',
      __id: `__each-item__:${key}:${String(field)}`,
      __eachItemKey: key,
      __field: String(field),
      __index: index,
      get: () => undefined,
      subscribe: () => () => { },
    }
  }) as unknown as EachItemAccessor<T>
  Object.assign(feEachItem, {
    __kind: 'feEachItem' as const,
    __eachItemKey: key,
    __index: index,
  })
  return feEachItem
}

// ─── basic ───────────────────────────────────────────────────────────

describe('onEvent — basic', () => {
  it('emits data-state-on-<eventName> with JSON payload (id + empty beArgs)', () => {
    expect(onEvent('click', mockAction<HTMLButtonElement>('home.click')))
      .toEqual({
        'data-state-on-click': JSON.stringify({ id: 'home.click', beArgs: {} }),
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
      .toEqual({ 'data-state-on-click': JSON.stringify({ id: 'a', beArgs: {} }) })
  })

  it('accepts HTMLInputElement', () => {
    expect(onEvent('input', mockAction<HTMLInputElement>('b')))
      .toEqual({ 'data-state-on-input': JSON.stringify({ id: 'b', beArgs: {} }) })
  })

  it('accepts SVGElement', () => {
    expect(onEvent('click', mockAction<SVGElement>('c')))
      .toEqual({ 'data-state-on-click': JSON.stringify({ id: 'c', beArgs: {} }) })
  })

  it('accepts HTMLFormElement', () => {
    expect(onEvent('submit', mockAction<HTMLFormElement>('d')))
      .toEqual({ 'data-state-on-submit': JSON.stringify({ id: 'd', beArgs: {} }) })
  })

  it('accepts generic HTMLElement', () => {
    expect(onEvent('click', mockAction<HTMLElement>('e')))
      .toEqual({ 'data-state-on-click': JSON.stringify({ id: 'e', beArgs: {} }) })
  })
})

// ─── beArgs ────────────────────────────────────────────────────────────

describe('onEvent — beArgs', () => {
  it('emits beArgs object in the payload', () => {
    const result = onEvent(
      'click',
      mockAction<HTMLButtonElement, { id: number }>('home.deleteTodo'),
      { beArgs: { id: 42 } },
    )
    expect(result).toEqual({
      'data-state-on-click': JSON.stringify({
        id: 'home.deleteTodo',
        beArgs: { id: 42 },
      }),
    })
  })

  it('emits multiple beArgs in the object', () => {
    const result = onEvent(
      'click',
      mockAction<HTMLButtonElement, { greeting: string; count: number }>('home.log'),
      { beArgs: { greeting: 'hello', count: 1 } },
    )
    expect(result).toEqual({
      'data-state-on-click': JSON.stringify({
        id: 'home.log',
        beArgs: { greeting: 'hello', count: 1 },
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
        beArgs: {},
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
        beArgs: {},
        options: { capture: true },
      }),
    })
  })

  it('omits options for boolean false', () => {
    const result = onEvent('click', mockAction<HTMLButtonElement>('home.click'), {
      options: false,
    })
    expect(result).toEqual({
      'data-state-on-click': JSON.stringify({ id: 'home.click', beArgs: {} }),
    })
  })

  it('omits empty options object', () => {
    const result = onEvent('click', mockAction<HTMLButtonElement>('home.click'), {
      options: {},
    })
    expect(result).toEqual({
      'data-state-on-click': JSON.stringify({ id: 'home.click', beArgs: {} }),
    })
  })

  it('emits beArgs and options together', () => {
    const result = onEvent(
      'click',
      mockAction<HTMLButtonElement, { id: number }>('home.delete'),
      { beArgs: { id: 1 }, options: { once: true } },
    )
    expect(result).toEqual({
      'data-state-on-click': JSON.stringify({
        id: 'home.delete',
        beArgs: { id: 1 },
        options: { once: true },
      }),
    })
  })
})

// ─── feEachItem support ─────────────────────────────────────────────────────

describe('onEvent — feEachItem support', () => {
  it('emits feEachItem: true when feEachItem is provided', () => {
    const act = mockChildAction<HTMLButtonElement, { id: string }>('home.deleteTodo')
    const feEachItem = mockFeEachItem<{ id: string }>('abc')
    const result = onEvent('click', act, { feEachItem })
    const payload = JSON.parse(
      (result as { 'data-state-on-click': string })['data-state-on-click'],
    )
    expect(payload.feEachItem).toBe(true)
    expect(payload.id).toBe('home.deleteTodo')
    expect(payload.beArgs).toEqual({})
  })

  it('emits feEachItem: true alongside beArgs object', () => {
    const act = mockChildAction<HTMLButtonElement, { id: string }, { extra: string }>(
      'home.deleteTodo',
    )
    const feEachItem = mockFeEachItem<{ id: string }>('abc')
    const result = onEvent('click', act, { feEachItem, beArgs: { extra: 'x' } })
    const payload = JSON.parse(
      (result as { 'data-state-on-click': string })['data-state-on-click'],
    )
    expect(payload.feEachItem).toBe(true)
    expect(payload.beArgs).toEqual({ extra: 'x' })
  })

  it('emits feEachItem: true alongside options', () => {
    const act = mockChildAction<HTMLButtonElement, { id: string }>('home.deleteTodo')
    const feEachItem = mockFeEachItem<{ id: string }>('abc')
    const result = onEvent('click', act, { feEachItem, options: { once: true } })
    const payload = JSON.parse(
      (result as { 'data-state-on-click': string })['data-state-on-click'],
    )
    expect(payload.feEachItem).toBe(true)
    expect(payload.options).toEqual({ once: true })
  })

  it('emits feEachItem: true alongside beArgs and options together', () => {
    const act = mockChildAction<HTMLButtonElement, { id: string }, { extra: string }>(
      'home.deleteTodo',
    )
    const feEachItem = mockFeEachItem<{ id: string }>('abc')
    const result = onEvent('click', act, {
      feEachItem,
      beArgs: { extra: 'x' },
      options: { once: true },
    })
    const payload = JSON.parse(
      (result as { 'data-state-on-click': string })['data-state-on-click'],
    )
    expect(payload.feEachItem).toBe(true)
    expect(payload.beArgs).toEqual({ extra: 'x' })
    expect(payload.options).toEqual({ once: true })
  })

  it('accepts action with unknown feEachItem type when feEachItem provided (compile-time)', () => {
    const act = mockAction<HTMLButtonElement>('home.noop')
    const feEachItem = mockFeEachItem<{ id: string }>('abc')
    expect(() => onEvent('click', act, { feEachItem })).not.toThrow()
  })

  it('rejects action with mismatched feEachItem type (compile-time)', () => {
    const act = mockChildAction<HTMLButtonElement, { wrong: number }>('home.wrong')
    const feEachItem = mockFeEachItem<{ id: string }>('abc')
    // @ts-expect-error — action expects EachItemAccessor<{ wrong: number }>,
    // but feEachItem is EachItemAccessor<{ id: string }>
    expect(() => onEvent('click', act, { feEachItem })).not.toThrow()
  })

  it('accepts eventListener without feEachItem spec when feEachItem provided (compile-time)', () => {
    const act = Object.assign(eventListener(() => { }), { __id: 'home.noop' } as const)
    const feEachItem = mockFeEachItem<{ id: string }>('abc')
    // Empty spec → ResolveSpecFeEachItem = unknown → accepts any feEachItem
    expect(() => onEvent('click', act, { feEachItem })).not.toThrow()
  })

  it('accepts eventListener with matching feEachItem spec (auto-wrap)', () => {
    const act = Object.assign(
      eventListener<{ feEachItem: { id: string } }>(({ feEachItem }) => {
        void feEachItem('id')
      }),
      { __id: 'home.feEachItem' } as const,
    )
    const feEachItem = mockFeEachItem<{ id: string }>('abc')
    expect(() => onEvent('click', act, { feEachItem })).not.toThrow()
  })

  it('accepts eventListener with explicit EachItemAccessor in spec (marker-kept)', () => {
    const act = Object.assign(
      eventListener<{ feEachItem: EachItemAccessor<{ id: string }> }>(({ feEachItem }) => {
        void feEachItem('id')
      }),
      { __id: 'home.feEachItem' } as const,
    )
    const feEachItem = mockFeEachItem<{ id: string }>('abc')
    expect(() => onEvent('click', act, { feEachItem })).not.toThrow()
  })

  it('accepts eventListener with feEachItem + beArgs spec', () => {
    const act = Object.assign(
      eventListener<{ feEachItem: { id: string }; beArgs: { extra: string } }>(
        ({ feEachItem, beArgs }) => {
          void feEachItem('id')
          void beArgs.extra
        },
      ),
      { __id: 'home.feEachItem' } as const,
    )
    const feEachItem = mockFeEachItem<{ id: string }>('abc')
    expect(() => onEvent('click', act, { feEachItem, beArgs: { extra: 'x' } })).not.toThrow()
  })

  it('accepts eventListener with beArgs spec only', () => {
    const act = Object.assign(
      eventListener<{ beArgs: { id: number } }>(({ beArgs }) => {
        void beArgs.id
      }),
      { __id: 'home.log' } as const,
    )
    expect(() => onEvent('click', act, { beArgs: { id: 42 } })).not.toThrow()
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

  it('throws when a raw action is given with feEachItem', () => {
    const raw = eventListener<{ feEachItem: { id: string } }>(() => { })
    const feEachItem = mockFeEachItem<{ id: string }>('abc')
    expect(() => onEvent('click', raw, { feEachItem }))
      .toThrow(/@onewhoknows\/state\/onEvent/)
  })
})
