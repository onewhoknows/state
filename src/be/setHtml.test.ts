// src/be/setHtml.test.ts

import { describe, it, expect } from 'vitest'
import { setHtml } from './setHtml.ts'
import { signal } from '../fe/signal.ts'
import type { Signal, Computed, EachField } from '../fe/types.ts'

function mockSignal<T>(id: string): Signal<T> {
  return { __kind: 'signal', __id: id } as unknown as Signal<T>
}

function mockComputed<T>(id: string): Computed<T> {
  return { __kind: 'computed', __id: id } as unknown as Computed<T>
}

describe('setHtml', () => {
  it('emits data-state-html with the signal id', () => {
    expect(setHtml(mockSignal<string>('home.content')))
      .toEqual({ 'data-state-html': 'home.content' })
  })

  it('emits data-state-html with a computed id', () => {
    expect(setHtml(mockComputed<string>('home.rendered')))
      .toEqual({ 'data-state-html': 'home.rendered' })
  })

  it('returns exactly one attribute key', () => {
    expect(Object.keys(setHtml(mockSignal<string>('a.b'))))
      .toEqual(['data-state-html'])
  })

  it('throws when given a raw signal (no __id)', () => {
    const raw = signal('')
    expect(() => setHtml(raw)).toThrow(/setHtml.*@onewhoknows\/state\/compiled/)
  })

  it('accepts EachField sources', () => {
    const field: EachField<string> = {
      __kind: 'eachField',
      __id: '__each-item__:abc:html',
      __eachItemKey: 'abc',
      __field: 'html',
      get: () => '<b>hi</b>',
      subscribe: () => () => { },
    }
    expect(setHtml(field)).toEqual({ 'data-state-html': '__each-item__:abc:html' })
  })
})
