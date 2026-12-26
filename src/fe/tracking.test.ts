// src/fe/subscribers.test.ts

import { describe, it, expect } from 'vitest'
import { signal } from './signal.ts'
import { computed } from './computed.ts'
import { getSubscribers } from './subscribers/getSubscribers.ts'
import { Computed, Signal } from '../types.ts'
import { attachSubscribers } from './subscribers/attachSubscribers.ts'
import { subscriberCount } from './subscribers/getSubscribers.ts'

describe('attachSubscribers / getSubscribers', () => {
  it('signal() attaches a subscriber array retrievable via getSubscribers', () => {
    const s = signal(0)
    const subs = getSubscribers(s)
    expect(Array.isArray(subs)).toBe(true)
  })

  it('computed() attaches a subscriber set retrievable via getSubscribers', () => {
    const c = computed(() => 1)
    const subs = getSubscribers(c)
    expect(subs).toBeInstanceOf(Set)   // ← passes again with raw backing
  })

  it('returns an empty set for a source that was never attached', () => {
    const fake = { __kind: 'signal' } as Signal<unknown>
    expect(subscriberCount(fake)).toBe(0)
  })

  it('returns an empty set for an unknown computed', () => {
    const fake = { __kind: 'computed' } as Computed<unknown>
    expect(subscriberCount(fake)).toBe(0)
  })

  it('attachSubscribers replaces a previously attached set', () => {
    const s = signal(0)
    const custom = new Set<(v: number) => void>()
    attachSubscribers(s, custom)
    expect(getSubscribers(s)).toBe(custom)
  })
})
