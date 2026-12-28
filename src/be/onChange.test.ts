// src/be/onChange.test.ts

import { describe, it, expect } from 'vitest'
import { onChange } from './onChange.ts'
import { changeListener } from '../fe/changeListener.ts'
import type { Action, ChangeContext, EachItemAccessor } from '../types.ts'

// ─── mocks ───────────────────────────────────────────────────────────

function mockListener(
  id: string,
): Action<[ChangeContext<Element, unknown, Record<string, unknown>>], void> {
  return { __kind: 'action', __id: id } as unknown as Action<
    [ChangeContext<Element, unknown, Record<string, unknown>>],
    void
  >
}

/**
 * Match what `changeListener<{ feEachItem: T }>` actually produces —
 * ResolveSpecFeEachItem auto-wraps T into EachItemAccessor<T>.
 */
function mockFeEachItemListener<T>(
  id: string,
): Action<[ChangeContext<Element, EachItemAccessor<T>, Record<string, unknown>>], void> {
  return { __kind: 'action', __id: id } as unknown as Action<
    [ChangeContext<Element, EachItemAccessor<T>, Record<string, unknown>>],
    void
  >
}

function mockFeEachItem<T>(key: string): EachItemAccessor<T> {
  const feEachItem = ((field?: keyof T): unknown => {
    if (field === undefined) return undefined
    return {
      __kind: 'eachField',
      __id: `__each-item__:${key}:${String(field)}`,
      __eachItemKey: key,
      __field: String(field),
      __index: 0,
      get: () => undefined,
      subscribe: () => () => { },
    }
  }) as unknown as EachItemAccessor<T>
  Object.assign(feEachItem, {
    __kind: 'feEachItem' as const,
    __eachItemKey: key,
    __index: 0,
  })
  return feEachItem
}

// ─── tests ───────────────────────────────────────────────────────────

describe('onChange', () => {
  it('emits JSON payload with listener id (no feEachItem, no beArgs)', () => {
    const listener = mockListener('calculator.titleUpdate')
    const result = onChange(listener)
    const parsed = JSON.parse(
      (result as { 'data-state-on-change': string })['data-state-on-change'],
    )
    expect(parsed).toEqual({ id: 'calculator.titleUpdate' })
  })

  it('returns exactly one attribute key', () => {
    expect(Object.keys(onChange(mockListener('a.b'))))
      .toEqual(['data-state-on-change'])
  })

  it('throws when given a raw changeListener (no __id)', () => {
    const raw = changeListener(() => { })
    expect(() => onChange(raw)).toThrow(/onChange.*@onewhoknows\/state\/compiled/)
  })

  it('emits feEachItem: true when feEachItem is provided', () => {
    const listener = mockFeEachItemListener<{ id: string }>('calc.log')
    const feEachItem = mockFeEachItem<{ id: string }>('abc')
    const result = onChange(listener, { feEachItem })
    const parsed = JSON.parse(
      (result as { 'data-state-on-change': string })['data-state-on-change'],
    )
    expect(parsed.id).toBe('calc.log')
    expect(parsed.feEachItem).toBe(true)
  })

  it('emits beArgs as an object when provided', () => {
    const listener = mockListener('calc.log')
    const result = onChange(listener, { beArgs: { greeting: 'hello', count: 42 } })
    const parsed = JSON.parse(
      (result as { 'data-state-on-change': string })['data-state-on-change'],
    )
    expect(parsed.beArgs).toEqual({ greeting: 'hello', count: 42 })
  })

  it('omits beArgs when empty object', () => {
    const listener = mockListener('calc.log')
    const result = onChange(listener, { beArgs: {} })
    const parsed = JSON.parse(
      (result as { 'data-state-on-change': string })['data-state-on-change'],
    )
    expect('beArgs' in parsed).toBe(false)
  })

  it('emits feEachItem: true alongside beArgs', () => {
    const listener = mockFeEachItemListener<{ id: string }>('calc.log')
    const feEachItem = mockFeEachItem<{ id: string }>('abc')
    const result = onChange(listener, {
      feEachItem,
      beArgs: { prefix: 'Total:', suffix: '!' },
    })
    const parsed = JSON.parse(
      (result as { 'data-state-on-change': string })['data-state-on-change'],
    )
    expect(parsed.feEachItem).toBe(true)
    expect(parsed.beArgs).toEqual({ prefix: 'Total:', suffix: '!' })
  })

  it('accepts changeListener with matching feEachItem spec (auto-wrap)', () => {
    const act = Object.assign(
      changeListener<{ feEachItem: { id: string } }>(({ feEachItem }) => {
        // feEachItem is EachItemAccessor<{ id: string }> after auto-wrap
        void feEachItem('id')
      }),
      { __id: 'test.act' } as const,
    )
    const feEachItem = mockFeEachItem<{ id: string }>('abc')
    expect(() => onChange(act, { feEachItem })).not.toThrow()
  })

  it('accepts changeListener with feEachItem + beArgs spec', () => {
    const act = Object.assign(
      changeListener<{ feEachItem: { id: string }; beArgs: { extra: string } }>(
        ({ feEachItem, beArgs }) => {
          void feEachItem('id')
          void beArgs.extra
        },
      ),
      { __id: 'test.act' } as const,
    )
    const feEachItem = mockFeEachItem<{ id: string }>('abc')
    expect(() => onChange(act, { feEachItem, beArgs: { extra: 'hi' } })).not.toThrow()
  })

  it('accepts changeListener with beArgs spec only', () => {
    const act = Object.assign(
      changeListener<{ beArgs: { prefix: string } }>(({ beArgs }) => {
        void beArgs.prefix
      }),
      { __id: 'test.act' } as const,
    )
    expect(() => onChange(act, { beArgs: { prefix: 'Total:' } })).not.toThrow()
  })
})
