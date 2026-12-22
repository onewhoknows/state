// src/be/setSignal.test.ts

import { describe, it, expect } from 'vitest'
import { setSignal } from './setSignal.ts'
import { signal } from '../fe/signal.ts'
import type { Signal } from '../fe/types.ts'

function mockSignal<T>(id: string): Signal<T> {
  return { __kind: 'signal', __id: id } as unknown as Signal<T>
}

describe('setSignal', () => {
  it('emits a keyed data-state-set-<id> attribute with JSON-stringified value', () => {
    expect(setSignal(mockSignal<string>('home.name'), 'Alice'))
      .toEqual({ 'data-state-set-home.name': JSON.stringify('Alice') })
  })

  it('handles numeric values', () => {
    expect(setSignal(mockSignal<number>('home.count'), 42))
      .toEqual({ 'data-state-set-home.count': JSON.stringify(42) })
  })

  it('handles boolean values', () => {
    expect(setSignal(mockSignal<boolean>('home.flag'), true))
      .toEqual({ 'data-state-set-home.flag': JSON.stringify(true) })
  })

  it('handles object values', () => {
    const obj = { id: 1, name: 'x' }
    expect(setSignal(mockSignal<{ id: number; name: string }>('home.obj'), obj))
      .toEqual({ 'data-state-set-home.obj': JSON.stringify(obj) })
  })

  it('handles null values', () => {
    expect(setSignal(mockSignal<string | null>('home.x'), null))
      .toEqual({ 'data-state-set-home.x': JSON.stringify(null) })
  })

  it('returns exactly one attribute key', () => {
    expect(Object.keys(setSignal(mockSignal<string>('a.b'), 'x')))
      .toEqual(['data-state-set-a.b'])
  })

  it('rejects mismatched value types at compile time', () => {
    // @ts-expect-error — number is not assignable to string
    expect(() => setSignal(mockSignal<string>('home.x'), 42)).not.toThrow()
  })

  it('throws when given a raw signal (no __id)', () => {
    const raw = signal('')
    expect(() => setSignal(raw, 'x'))
      .toThrow(/setSignal.*@onewhoknows\/state\/compiled/)
  })
})
