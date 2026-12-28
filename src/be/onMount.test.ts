// src/be/onMount.test.ts

import { onMount } from './onMount.ts'
import { describe, it, expect } from 'vitest'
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

/**
 * Match what `mountListener<{ feEachItem: T }>` actually produces —
 * ResolveSpecFeEachItem auto-wraps T into EachItemAccessor<T>, so the
 * action's R is the accessor, not the raw item.
 */
function mockFeEachItemMountAction<
  T,
  A extends Record<string, unknown> = Record<string, unknown>,
>(
  id: string,
): Action<[MountContext<Element, EachItemAccessor<T>, A>], void> {
  return { __kind: 'action', __id: id } as unknown as Action<
    [MountContext<Element, EachItemAccessor<T>, A>],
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

describe('onMount', () => {
  it('emits data-state-on-mount with a JSON payload (id + empty beArgs)', () => {
    expect(onMount(mockMountAction('calc.install')))
      .toEqual({
        'data-state-on-mount': JSON.stringify({ id: 'calc.install', beArgs: {} }),
      })
  })

  it('emits beArgs as an object when provided', () => {
    expect(
      onMount(mockMountAction<{ foo: string }>('calc.install'), {
        beArgs: { foo: 'hello' },
      }),
    ).toEqual({
      'data-state-on-mount': JSON.stringify({
        id: 'calc.install',
        beArgs: { foo: 'hello' },
      }),
    })
  })

  it('emits multiple beArgs in the object', () => {
    expect(
      onMount(mockMountAction<{ a: string; b: number }>('calc.install'), {
        beArgs: { a: 'hello', b: 42 },
      }),
    ).toEqual({
      'data-state-on-mount': JSON.stringify({
        id: 'calc.install',
        beArgs: { a: 'hello', b: 42 },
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

  it('emits feEachItem: true when feEachItem is provided', () => {
    const act = mockFeEachItemMountAction<{ id: string }>('calc.install')
    const feEachItem = mockFeEachItem<{ id: string }>('abc')
    const result = onMount(act, { feEachItem })
    const payload = JSON.parse(
      (result as { 'data-state-on-mount': string })['data-state-on-mount'],
    )
    expect(payload.feEachItem).toBe(true)
    expect(payload.id).toBe('calc.install')
    expect(payload.beArgs).toEqual({})
  })

  it('emits feEachItem: true alongside beArgs object', () => {
    const act = mockFeEachItemMountAction<{ id: string }, { extra: string }>('calc.install')
    const feEachItem = mockFeEachItem<{ id: string }>('abc')
    const result = onMount(act, { feEachItem, beArgs: { extra: 'hello' } })
    const payload = JSON.parse(
      (result as { 'data-state-on-mount': string })['data-state-on-mount'],
    )
    expect(payload.feEachItem).toBe(true)
    expect(payload.beArgs).toEqual({ extra: 'hello' })
  })

  it('accepts mountListener with no feEachItem spec when feEachItem provided (R = unknown)', () => {
    const act = Object.assign(mountListener(() => { }), { __id: 'test.install' } as const)
    const feEachItem = mockFeEachItem<{ id: string }>('abc')
    // Empty spec → ResolveSpecFeEachItem = unknown → accepts any feEachItem
    expect(() => onMount(act, { feEachItem })).not.toThrow()
  })

  it('rejects mountListener with mismatched child type (compile-time)', () => {
    const act = Object.assign(
      mountListener<{ feEachItem: { wrong: number } }>(() => { }),
      { __id: 'test.install' } as const,
    )
    const feEachItem = mockFeEachItem<{ id: string }>('abc')
    // @ts-expect-error — child type mismatch
    expect(() => onMount(act, { feEachItem })).not.toThrow()
  })

  it('accepts mountListener with matching row spec (auto-wrap)', () => {
    const act = Object.assign(
      mountListener<{ feEachItem: { id: string } }>(() => { }),
      { __id: 'test.install' } as const,
    )
    const feEachItem = mockFeEachItem<{ id: string }>('abc')
    expect(() => onMount(act, { feEachItem })).not.toThrow()
  })

  it('accepts mountListener with feEachItem + beArgs spec', () => {
    const act = Object.assign(
      mountListener<{ feEachItem: { id: string }; beArgs: { extra: string } }>(() => { }),
      { __id: 'test.install' } as const,
    )
    const feEachItem = mockFeEachItem<{ id: string }>('abc')
    expect(() => onMount(act, { feEachItem, beArgs: { extra: 'hi' } })).not.toThrow()
  })
})
