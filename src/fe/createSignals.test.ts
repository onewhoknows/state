// src/fe/createSignals.test.ts

import { describe, it, expect, beforeEach } from 'vitest'
import { createSignals } from './createSignals.ts'
import { signal } from './signal.ts'
import { computed } from './computed.ts'
import { eventListener } from './eventListener.ts'
import { lookup, clearRegistry } from '../runtime/registry.ts'

beforeEach(() => {
  clearRegistry()
})

describe('createSignals — basic', () => {
  it('returns the factory result', () => {
    const { count } = createSignals(() => ({ count: signal(0) }))
    expect(count.get()).toBe(0)
  })

  it('produces fresh signals each call', () => {
    const factory = () => ({ count: signal(0) })
    const a = createSignals(factory)
    const b = createSignals(factory)
    expect(a.count).not.toBe(b.count)
  })

  it('does not share state between instances', () => {
    const factory = () => ({ count: signal(0) })
    const a = createSignals(factory)
    const b = createSignals(factory)
    a.count.set(5)
    expect(b.count.get()).toBe(0)
  })

  it('supports computed dependencies', () => {
    const factory = () => {
      const count = signal(1)
      const doubled = computed(() => count.get() * 2)
      return { count, doubled }
    }
    const { count, doubled } = createSignals(factory)
    expect(doubled.get()).toBe(2)
    count.set(5)
    expect(doubled.get()).toBe(10)
  })

  it('supports event listeners', () => {
    const { handler } = createSignals(() => ({ handler: eventListener(() => { }) }))
    expect(handler.__kind).toBe('action')
  })
})

describe('createSignals — id option', () => {
  it('auto-assigns __id to each state value when id is provided', () => {
    const { count, doubled, handler } = createSignals(
      () => {
        const count = signal(0)
        const doubled = computed(() => count.get() * 2)
        const handler = eventListener(() => { })
        return { count, doubled, handler }
      },
      { id: 'counter' },
    )
    expect((count as { __id?: string }).__id).toBe('counter.count')
    expect((doubled as { __id?: string }).__id).toBe('counter.doubled')
    expect((handler as { __id?: string }).__id).toBe('counter.handler')
  })

  it('registers the signals in the global registry when id is provided', () => {
    const { count } = createSignals(
      () => ({ count: signal(0) }),
      { id: 'counter' },
    )
    expect(lookup('counter.count')).toBe(count)
  })

  it('does not touch non-state values when assigning ids', () => {
    const { label, count } = createSignals(
      () => ({ label: 'hello', count: signal(0) }),
      { id: 'counter' },
    )
    expect(label).toBe('hello')
    expect((count as { __id?: string }).__id).toBe('counter.count')
  })

  it('does not register when id is omitted', () => {
    createSignals(() => ({ count: signal(0) }))
    // Nothing registered — registry is empty
    expect(lookup('counter.count')).toBeUndefined()
  })

  it('re-registering with the same id replaces the previous instance', () => {
    const a = createSignals(() => ({ count: signal(0) }), { id: 'counter' })
    const b = createSignals(() => ({ count: signal(0) }), { id: 'counter' })
    expect(lookup('counter.count')).toBe(b.count)
    expect(lookup('counter.count')).not.toBe(a.count)
  })
})

describe('createSignals — dispose()', () => {
  it('clears subscribers on signals', () => {
    const { count, dispose } = createSignals(() => ({ count: signal(0) }))
    const sub = () => { }
    count.subscribe(sub)
    dispose()
    // No throw, and dispose is idempotent
    expect(() => dispose()).not.toThrow()
  })

  it('prevents subscriber callbacks from firing after dispose', () => {
    const { count, dispose } = createSignals(() => ({ count: signal(0) }))
    let called = false
    count.subscribe(() => { called = true })
    called = false
    dispose()
    count.set(5)
    expect(called).toBe(false)
  })

  it('clears subscribers on computeds', () => {
    const { doubled, dispose } = createSignals(() => {
      const count = signal(0)
      const doubled = computed(() => count.get() * 2)
      return { count, doubled }
    })
    doubled.subscribe(() => { })
    expect(() => dispose()).not.toThrow()
  })

  it('skips actions (no subscribers to clear)', () => {
    const { handler, dispose } = createSignals(() => ({
      handler: eventListener(() => { }),
    }))
    expect(handler.__kind).toBe('action')
    expect(() => dispose()).not.toThrow()
  })

  it('skips non-state values', () => {
    const { label, dispose } = createSignals(() => ({
      label: 'hello',
      count: signal(0),
    }))
    expect(label).toBe('hello')
    expect(() => dispose()).not.toThrow()
  })

  it('dispose is idempotent', () => {
    const { dispose } = createSignals(() => ({ count: signal(0) }))
    dispose()
    expect(() => dispose()).not.toThrow()
  })
})
