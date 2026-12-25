// src/be/setAttribute.test.ts

import { describe, it, expect } from 'vitest'
import { setAttribute } from './setAttribute.ts'
import { signal } from '../fe/signal.ts'
import type { Signal, Computed, EachField } from '../fe/types.ts'

function mockSignal<T>(id: string): Signal<T> {
  return { __kind: 'signal', __id: id } as unknown as Signal<T>
}

function mockComputed<T>(id: string): Computed<T> {
  return { __kind: 'computed', __id: id } as unknown as Computed<T>
}

describe('setAttribute — static value', () => {
  it('emits a JSON payload with condition, name, value', () => {
    expect(setAttribute(mockSignal<boolean>('home.isPositive'), 'class', 'positive'))
      .toEqual({
        'data-state-attribute': JSON.stringify({
          condition: 'home.isPositive',
          name: 'class',
          value: 'positive',
        }),
      })
  })

  it('handles empty-string values (boolean HTML attributes)', () => {
    expect(setAttribute(mockSignal<boolean>('a'), 'disabled', ''))
      .toEqual({
        'data-state-attribute': JSON.stringify({ condition: 'a', name: 'disabled', value: '' }),
      })
  })

  it('handles | in values via JSON encoding', () => {
    expect(setAttribute(mockSignal<boolean>('id'), 'title', 'hello|world'))
      .toEqual({
        'data-state-attribute': JSON.stringify({ condition: 'id', name: 'title', value: 'hello|world' }),
      })
  })

  it('works with computed conditions', () => {
    expect(setAttribute(mockComputed<boolean>('home.isExpanded'), 'aria-expanded', 'true'))
      .toEqual({
        'data-state-attribute': JSON.stringify({
          condition: 'home.isExpanded',
          name: 'aria-expanded',
          value: 'true',
        }),
      })
  })

  it('accepts EachField conditions', () => {
    const field: EachField<boolean> = {
      __kind: 'eachField',
      __id: '__each-item__:abc:isPositive',
      __eachItemKey: 'abc',
      __field: 'isPositive',
      get: () => true,
      subscribe: () => () => { },
    }
    expect(setAttribute(field, 'class', 'positive')).toEqual({
      'data-state-attribute': JSON.stringify({
        condition: '__each-item__:abc:isPositive',
        name: 'class',
        value: 'positive',
      }),
    })
  })

  it('accepts EachField dynamic values', () => {
    const cond: EachField<boolean> = {
      __kind: 'eachField',
      __id: '__each-item__:abc:active',
      __eachItemKey: 'abc',
      __field: 'active',
      get: () => true,
      subscribe: () => () => { },
    }
    const value: EachField<string> = {
      __kind: 'eachField',
      __id: '__each-item__:abc:title',
      __eachItemKey: 'abc',
      __field: 'title',
      get: () => 'hi',
      subscribe: () => () => { },
    }
    expect(setAttribute(cond, 'title', value)).toEqual({
      'data-state-attribute': JSON.stringify({
        condition: '__each-item__:abc:active',
        name: 'title',
        valueSignal: '__each-item__:abc:title',
      }),
    })
  })
})

describe('setAttribute — dynamic value', () => {
  it('emits a valueSignal field for a signal value', () => {
    expect(setAttribute(mockSignal<boolean>('home.isPos'), 'title', mockSignal<string>('home.title')))
      .toEqual({
        'data-state-attribute': JSON.stringify({
          condition: 'home.isPos',
          name: 'title',
          valueSignal: 'home.title',
        }),
      })
  })

  it('emits a valueSignal field for a computed value', () => {
    expect(setAttribute(mockSignal<boolean>('home.isPos'), 'title', mockComputed<string>('home.computedTitle')))
      .toEqual({
        'data-state-attribute': JSON.stringify({
          condition: 'home.isPos',
          name: 'title',
          valueSignal: 'home.computedTitle',
        }),
      })
  })
})

describe('setAttribute — compile-time guards', () => {
  it('rejects non-boolean conditions', () => {
    const numSignal = mockSignal<number>('x')
    // @ts-expect-error — number is not boolean
    expect(() => setAttribute(numSignal, 'class', 'x')).not.toThrow()
  })

  it('rejects non-boolean computed conditions', () => {
    const strComputed = mockComputed<string>('y')
    // @ts-expect-error — string is not boolean
    expect(() => setAttribute(strComputed, 'class', 'x')).not.toThrow()
  })

  it('rejects non-string dynamic values', () => {
    const numSignal = mockSignal<number>('x')
    // @ts-expect-error — number is not string
    expect(() => setAttribute(mockSignal<boolean>('c'), 'title', numSignal)).not.toThrow()
  })
})

describe('setAttribute — runtime guard', () => {
  it('throws when given a raw signal condition (no __id)', () => {
    const raw = signal(true)
    expect(() => setAttribute(raw, 'class', 'x')).toThrow(/setAttribute.*@onewhoknows\/state\/compiled/)
  })

  it('throws when given a raw signal value (no __id)', () => {
    const raw = signal('hi')
    expect(() => setAttribute(mockSignal<boolean>('c'), 'title', raw))
      .toThrow(/setAttribute.*@onewhoknows\/state\/compiled/)
  })
})
