// src/be/setText.test.ts

import { describe, it, expect } from 'vitest'
import { setText } from './setText.ts'
import { signal } from '../fe/signal.ts'
import type { Signal, Computed, EachField } from '../fe/types.ts'

function mockSignal<T>(id: string): Signal<T> {
  return { __kind: 'signal', __id: id } as unknown as Signal<T>
}

function mockComputed<T>(id: string): Computed<T> {
  return { __kind: 'computed', __id: id } as unknown as Computed<T>
}

describe('setText', () => {
  it('emits data-state-text with a signal id', () => {
    expect(setText(mockSignal<number>('home.sum')))
      .toEqual({ 'data-state-text': 'home.sum' })
  })

  it('emits data-state-text with a computed id', () => {
    expect(setText(mockComputed<string>('home.greeting')))
      .toEqual({ 'data-state-text': 'home.greeting' })
  })

  it('throws when given a raw signal (no __id)', () => {
    const raw = signal(0)
    expect(() => setText(raw)).toThrow(/setText.*@onewhoknows\/state\/compiled/)
  })

  it('accepts any value type T', () => {
    expect(setText(mockSignal<boolean>('a'))).toEqual({ 'data-state-text': 'a' })
    expect(setText(mockSignal<{ x: number }>('b'))).toEqual({ 'data-state-text': 'b' })
    expect(setText(mockSignal<number | null>('c'))).toEqual({ 'data-state-text': 'c' })
  })

  it('accepts EachField sources', () => {
    const field: EachField<string> = {
      __kind: 'eachField',
      __id: '__each-item__:abc:name',
      __eachItemKey: 'abc',
      __field: 'name',
      get: () => 'Alice',
      subscribe: () => () => { },
    }
    expect(setText(field)).toEqual({ 'data-state-text': '__each-item__:abc:name' })
  })
})
