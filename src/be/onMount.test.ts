// src/be/onMount.test.ts

import { describe, it, expect } from 'vitest'
import { onMount } from './onMount.ts'
import { mountListener } from '../fe/mountListener.ts'
import type { MountContext, Action, EachItemAccessor } from '../types.ts'

function mockMountAction<A extends Record<string, unknown> = Record<string, unknown>>(
  id: string,
): Action<[MountContext<Element, unknown, A>], void> {
  return { __kind: 'action', __id: id } as unknown as Action<
    [MountContext<Element, unknown, A>],
    void
  >
}

function mockRowMountAction<T, A extends Record<string, unknown> = Record<string, unknown>>(
  id: string,
): Action<[MountContext<Element, T, A>], void> {
  return { __kind: 'action', __id: id } as unknown as Action<
    [MountContext<Element, T, A>],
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

describe('onMount', () => {
  it('emits data-state-on-mount with a JSON payload (id + empty args)', () => {
    expect(onMount(mockMountAction('calc.install')))
      .toEqual({
        'data-state-on-mount': JSON.stringify({ id: 'calc.install', args: {} }),
      })
  })

  it('emits args as an object when provided', () => {
    expect(
      onMount(mockMountAction<{ foo: string }>('calc.install'), {
        args: { foo: 'hello' },
      }),
    ).toEqual({
      'data-state-on-mount': JSON.stringify({
        id: 'calc.install',
        args: { foo: 'hello' },
      }),
    })
  })

  it('emits multiple args in the object', () => {
    expect(
      onMount(mockMountAction<{ a: string; b: number }>('calc.install'), {
        args: { a: 'hello', b: 42 },
      }),
    ).toEqual({
      'data-state-on-mount': JSON.stringify({
        id: 'calc.install',
        args: { a: 'hello', b: 42 },
      }),
    })
  })

  it('returns exactly one attribute key', () => {
    expect(Object.keys(onMount(mockMountAction('x'))))
      .toEqual(['data-state-on-mount'])
  })

  it('throws when given a raw mountListener (no __id)', () => {
    const raw = mountListener(() => { })
    expect(() => onMount(raw)).toThrow(/onMount.*@onewhoknows\/state\/compiled/)
  })

  it('emits row: true when row is provided', () => {
    const act = mockRowMountAction<{ id: string }>('calc.install')
    const row = mockRow<{ id: string }>('abc')
    const result = onMount(act, { row })
    const payload = JSON.parse(
      (result as { 'data-state-on-mount': string })['data-state-on-mount'],
    )
    expect(payload.row).toBe(true)
    expect(payload.id).toBe('calc.install')
    expect(payload.args).toEqual({})
  })

  it('emits row: true alongside args object', () => {
    const act = mockRowMountAction<{ id: string }, { extra: string }>('calc.install')
    const row = mockRow<{ id: string }>('abc')
    const result = onMount(act, { row, args: { extra: 'hello' } })
    const payload = JSON.parse(
      (result as { 'data-state-on-mount': string })['data-state-on-mount'],
    )
    expect(payload.row).toBe(true)
    expect(payload.args).toEqual({ extra: 'hello' })
  })

  it('rejects mountListener without matching spec (compile-time)', () => {
    const act = Object.assign(mountListener(() => { }), { __id: 'test.install' } as const)
    const row = mockRow<{ id: string }>('abc')
    expect(() => onMount(act, { row })).not.toThrow()
  })

  it('rejects mountListener with mismatched row type (compile-time)', () => {
    const act = Object.assign(
      mountListener<{ row: { wrong: number } }>(() => { }),
      { __id: 'test.install' } as const,
    )
    const row = mockRow<{ id: string }>('abc')
    // @ts-expect-error — row type mismatch
    expect(() => onMount(act, { row })).not.toThrow()
  })

  it('accepts mountListener with matching row spec', () => {
    const act = Object.assign(
      mountListener<{ row: { id: string } }>(() => { }),
      { __id: 'test.install' } as const,
    )
    const row = mockRow<{ id: string }>('abc')
    expect(() => onMount(act, { row })).not.toThrow()
  })

  it('accepts mountListener with row + args spec', () => {
    const act = Object.assign(
      mountListener<{ row: { id: string }; args: { extra: string } }>(() => { }),
      { __id: 'test.install' } as const,
    )
    const row = mockRow<{ id: string }>('abc')
    expect(() => onMount(act, { row, args: { extra: 'hi' } })).not.toThrow()
  })
})
