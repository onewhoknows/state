// src/be/onChange.test.ts

import { describe, it, expect } from 'vitest'
import { onChange } from './onChange.ts'
import { changeListener } from '../fe/changeListener.ts'
import type { Action, ChangeContext } from '../fe/types.ts'

function mockListener(id: string): Action<[ChangeContext], (() => void)[]> {
  return { __kind: 'action', __id: id } as unknown as Action<[ChangeContext], (() => void)[]>
}

describe('onChange', () => {
  it('emits data-state-on-change with the listener id', () => {
    expect(onChange(mockListener('calculator.titleUpdate')))
      .toEqual({ 'data-state-on-change': 'calculator.titleUpdate' })
  })

  it('returns exactly one attribute key', () => {
    expect(Object.keys(onChange(mockListener('a.b'))))
      .toEqual(['data-state-on-change'])
  })

  it('throws when given a raw changeListener (no __id)', () => {
    const raw = changeListener(() => { })
    expect(() => onChange(raw)).toThrow(/onChange.*@onewhoknows\/state\/compiled/)
  })
})
