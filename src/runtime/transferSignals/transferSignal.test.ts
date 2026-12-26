// src/runtime/transferSignals/transferSignal.test.ts

import { signal } from '../../fe/signal.ts'
import { transferSignal } from './transferSignal.ts'
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { signalsByKey } from '../../fe/persist/signalsByKey.ts'

beforeEach(() => {
  signalsByKey.clear()
})

describe('transferSignal', () => {
  it('copies the value from old to new signal', () => {
    const oldSig = signal(1)
    const newSig = signal(0)

    transferSignal(oldSig, newSig)

    expect(newSig.get()).toBe(1)
  })

  it('transfers all subscribers from old to new', () => {
    const oldSig = signal(0)
    const newSig = signal(0)
    const sub = vi.fn()
    oldSig.subscribe(sub)
    sub.mockClear()

    transferSignal(oldSig, newSig)
    newSig.set(99)

    expect(sub).toHaveBeenCalledWith(99)
  })

  it('removes old signal from persist map', () => {
    const oldSig = signal('', { localStorage: 'test-key' })
    const newSig = signal('', { localStorage: 'test-key' })

    expect(signalsByKey.get('test-key')).toHaveLength(2)

    transferSignal(oldSig, newSig)

    expect(signalsByKey.get('test-key')).toHaveLength(1)
    expect(signalsByKey.get('test-key')![0]!.signal).toBe(newSig)
  })

  it('handles signal with no subscribers', () => {
    const oldSig = signal(1)
    const newSig = signal(0)
    expect(() => transferSignal(oldSig, newSig)).not.toThrow()
    expect(newSig.get()).toBe(1)
  })
})
