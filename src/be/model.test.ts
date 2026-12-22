// src/be/model.test.ts

import { describe, it, expect } from 'vitest'
import { model } from './model.ts'
import { signal } from '../fe/signal.ts'
import type { Signal } from '../fe/types.ts'

function mockSignal<T>(id: string): Signal<T> {
  return { __kind: 'signal', __id: id } as unknown as Signal<T>
}

describe('model', () => {
  it('emits data-state-model with the signal id', () => {
    expect(model(mockSignal<string>('home.name')))
      .toEqual({ 'data-state-model': 'home.name' })
  })

  it('returns exactly one attribute key', () => {
    expect(Object.keys(model(mockSignal<string>('x'))))
      .toEqual(['data-state-model'])
  })

  it('throws when given a raw signal (no __id)', () => {
    const raw = signal('')
    expect(() => model(raw)).toThrow(/model.*@onewhoknows\/state\/compiled/)
  })
})
