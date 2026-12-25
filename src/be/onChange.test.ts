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

function mockRowListener<T>(
  id: string,
): Action<[ChangeContext<Element, T, Record<string, unknown>>], void> {
  return { __kind: 'action', __id: id } as unknown as Action<
    [ChangeContext<Element, T, Record<string, unknown>>],
    void
  >
}

function mockRow<T>(key: string): EachItemAccessor<T> {
  const row = ((field?: keyof T): unknown => {
    if (field === undefined) return undefined
    return {
      __kind: 'eachField',
      __id: `__each-item__:${key}:${String(field)}`,
      __eachItemKey: key,
      __field: String(field),
      get: () => undefined,
      subscribe: () => () => { },
    }
  }) as unknown as EachItemAccessor<T>
  Object.assign(row, { __kind: 'row', __eachItemKey: key })
  return row
}

// ─── tests ───────────────────────────────────────────────────────────

describe('onChange', () => {
  it('emits JSON payload with listener id (no row, no args)', () => {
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

  it('emits row: true when row is provided', () => {
    const listener = mockRowListener<{ id: string }>('calc.log')
    const row = mockRow<{ id: string }>('abc')
    const result = onChange(listener, { row })
    const parsed = JSON.parse(
      (result as { 'data-state-on-change': string })['data-state-on-change'],
    )
    expect(parsed.id).toBe('calc.log')
    expect(parsed.row).toBe(true)
  })

  it('emits args as an object when provided', () => {
    const listener = mockListener('calc.log')
    const result = onChange(listener, { args: { greeting: 'hello', count: 42 } })
    const parsed = JSON.parse(
      (result as { 'data-state-on-change': string })['data-state-on-change'],
    )
    expect(parsed.args).toEqual({ greeting: 'hello', count: 42 })
  })

  it('omits args when empty object', () => {
    const listener = mockListener('calc.log')
    const result = onChange(listener, { args: {} })
    const parsed = JSON.parse(
      (result as { 'data-state-on-change': string })['data-state-on-change'],
    )
    expect('args' in parsed).toBe(false)
  })

  it('emits row: true alongside args', () => {
    const listener = mockRowListener<{ id: string }>('calc.log')
    const row = mockRow<{ id: string }>('abc')
    const result = onChange(listener, {
      row,
      args: { prefix: 'Total:', suffix: '!' },
    })
    const parsed = JSON.parse(
      (result as { 'data-state-on-change': string })['data-state-on-change'],
    )
    expect(parsed.row).toBe(true)
    expect(parsed.args).toEqual({ prefix: 'Total:', suffix: '!' })
  })

  it('accepts changeListener with matching row spec', () => {
    const act = Object.assign(
      changeListener<{ row: { id: string } }>(({ row }) => {
        void row.id
      }),
      { __id: 'test.act' } as const,
    )
    const row = mockRow<{ id: string }>('abc')
    expect(() => onChange(act, { row })).not.toThrow()
  })

  it('accepts changeListener with row + args spec', () => {
    const act = Object.assign(
      changeListener<{ row: { id: string }; args: { extra: string } }>(
        ({ row, args }) => {
          void row.id
          void args.extra
        },
      ),
      { __id: 'test.act' } as const,
    )
    const row = mockRow<{ id: string }>('abc')
    expect(() => onChange(act, { row, args: { extra: 'hi' } })).not.toThrow()
  })

  it('accepts changeListener with args spec only', () => {
    const act = Object.assign(
      changeListener<{ args: { prefix: string } }>(({ args }) => {
        void args.prefix
      }),
      { __id: 'test.act' } as const,
    )
    expect(() => onChange(act, { args: { prefix: 'Total:' } })).not.toThrow()
  })
})
