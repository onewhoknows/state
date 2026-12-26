// src/runtime/transferSignals/handleRemovedKey.test.ts

import { arr } from '../../fe/arr/arr.ts'
import { signal } from '../../fe/signal.ts'
import { handleRemovedKey } from './handleRemovedKey.ts'
import { describe, it, expect, beforeEach } from 'vitest'
import { register, lookup, clearRegistry } from '../registry.ts'
import { signalsByKey } from '../../fe/persist/signalsByKey.ts'

beforeEach(() => {
  clearRegistry()
  signalsByKey.clear()
})

describe('handleRemovedKey', () => {
  it('is safe for undefined oldVal', () => {
    expect(() => handleRemovedKey(undefined)).not.toThrow()
  })

  it('unregisters when oldVal has __id', () => {
    const s = Object.assign(signal(0), { __id: 'test.x' } as const)
    register({ x: s })
    expect(lookup('test.x')).toBe(s)

    handleRemovedKey({ __id: 'test.x', __kind: 'signal' })

    expect(lookup('test.x')).toBeUndefined()
  })

  it('skips unregister when oldVal has no __id', () => {
    handleRemovedKey({ __kind: 'signal' })
    // No throw — just a no-op on registry side
    expect(true).toBe(true)
  })

  it('removes persist for signal kind', () => {
    const s = signal('', { localStorage: 'sig-key' })
    Object.assign(s, { __id: 'test.s' })
    register({ s })
    expect(signalsByKey.get('sig-key')).toHaveLength(1)

    handleRemovedKey({ __id: 'test.s', __kind: 'signal' })

    expect(signalsByKey.get('sig-key')).toBeUndefined()
  })

  it('removes persist for array kind', () => {
    const a = arr([], { localStorage: 'arr-key' })
    Object.assign(a, { __id: 'test.a' })
    register({ a })
    expect(signalsByKey.get('arr-key')).toHaveLength(1)

    handleRemovedKey({ __id: 'test.a', __kind: 'array' })

    expect(signalsByKey.get('arr-key')).toBeUndefined()
  })

  it('does not touch persist for computed kind', () => {
    handleRemovedKey({ __id: 'test.c', __kind: 'computed' })
    // No persist entry — just verifying no error
    expect(signalsByKey.size).toBe(0)
  })
})
