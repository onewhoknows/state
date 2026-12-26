// src/runtime/transferSignals/transferComputed.test.ts

import { computed } from '../../fe/computed.ts'
import { describe, it, expect, vi } from 'vitest'
import { transferComputed } from './transferComputed.ts'

describe('transferComputed', () => {
  it('transfers subscribers from old to new computed', () => {
    const oldComp = computed(() => 1)
    const newComp = computed(() => 2)
    const sub = vi.fn()
    oldComp.subscribe(sub)
    sub.mockClear()

    transferComputed(oldComp, newComp)

    expect(sub).toHaveBeenCalledWith(2)
  })

  it('handles computed with no subscribers', () => {
    const oldComp = computed(() => 1)
    const newComp = computed(() => 2)
    expect(() => transferComputed(oldComp, newComp)).not.toThrow()
  })
})