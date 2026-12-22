// src/be/onMount.test.ts

import { onMount } from './onMount.ts'
import type { Action } from '../fe/types.ts'
import { describe, it, expect } from 'vitest'
import { mountListener, type MountContext } from '../fe/mountListener.ts'


function mockMountAction<A extends any[] = []>(id: string): Action<[MountContext, ...A]> {
  return { __kind: 'action', __id: id } as unknown as Action<[MountContext, ...A]>
}


describe('onMount', () => {
  it('emits data-state-on-mount with a JSON payload', () => {
    expect(onMount(mockMountAction('calc.install')))
      .toEqual({ 'data-state-on-mount': JSON.stringify({ id: 'calc.install', args: [] }) })
  })

  it('emits args when provided', () => {
    expect(onMount(mockMountAction<[string]>('calc.install'), { args: ['hello'] }))
      .toEqual({
        'data-state-on-mount': JSON.stringify({ id: 'calc.install', args: ['hello'] }),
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
})
