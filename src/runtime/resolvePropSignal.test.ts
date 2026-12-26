// src/runtime/resolvePropSignal.test.ts

import { describe, it, expect, beforeEach } from 'vitest'
import { resolvePropSignal } from './resolvePropSignal.ts'
import { register, clearRegistry } from './registry.ts'
import { obj } from '../fe/obj/obj.ts'
import { signal } from '../fe/signal.ts'
import { arr } from '../fe/arr/arr.ts'
import { computed } from '../fe/computed.ts'

beforeEach(() => { clearRegistry() })

// ─── parsing / rejection ──────────────────────────────────────────────

describe('resolvePropSignal — id parsing', () => {
  it('returns undefined for an id with no dot', () => {
    expect(resolvePropSignal('foo')).toBeUndefined()
  })

  it('returns undefined when the id ends with a dot (empty propKey)', () => {
    expect(resolvePropSignal('home.form.')).toBeUndefined()
  })

  it('returns undefined when the id starts with a dot (empty parentId)', () => {
    // lastDot is 0 → parentId is '' → lookup('') is undefined
    expect(resolvePropSignal('.foo')).toBeUndefined()
  })
})

// ─── parent resolution ────────────────────────────────────────────────

describe('resolvePropSignal — parent lookup', () => {
  it('returns undefined when the parent id is not registered', () => {
    expect(resolvePropSignal('missing.foo')).toBeUndefined()
  })

  it('returns undefined when the parent is a signal (not an object)', () => {
    const s = signal(1)
    Object.assign(s, { __id: 'home.num' })
    register({ num: s })

    expect(resolvePropSignal('home.num.foo')).toBeUndefined()
  })

  it('returns undefined when the parent is an array signal', () => {
    const a = arr<number>([])
    Object.assign(a, { __id: 'home.list' })
    register({ list: a })

    expect(resolvePropSignal('home.list.foo')).toBeUndefined()
  })

  it('returns undefined when the parent is a computed', () => {
    const c = computed(() => ({ foo: 1 }))
    Object.assign(c, { __id: 'home.comp' })
    register({ comp: c })

    expect(resolvePropSignal('home.comp.foo')).toBeUndefined()
  })
})

// ─── happy path ───────────────────────────────────────────────────────

describe('resolvePropSignal — resolution', () => {
  it('returns the prop signal for a valid id', () => {
    const o = obj({ a: 1, b: 2 })
    Object.assign(o, { __id: 'home.form' })
    register({ form: o })

    const p = resolvePropSignal('home.form.a')
    expect(p).toBeDefined()
    expect(p!.get()).toBe(1)
  })

  it('returns the same cached prop signal for repeated calls', () => {
    const o = obj({ a: 1 })
    Object.assign(o, { __id: 'home.form' })
    register({ form: o })

    expect(resolvePropSignal('home.form.a')).toBe(resolvePropSignal('home.form.a'))
  })

  it('returns distinct prop signals for distinct keys', () => {
    const o = obj({ a: 1, b: 2 })
    Object.assign(o, { __id: 'home.form' })
    register({ form: o })

    expect(resolvePropSignal('home.form.a')).not.toBe(resolvePropSignal('home.form.b'))
  })

  it('splits at the LAST dot for nested parent ids', () => {
    const o = obj({ a: 1 })
    Object.assign(o, { __id: 'app.home.form' })
    register({ form: o })

    const p = resolvePropSignal('app.home.form.a')
    expect(p).toBeDefined()
    expect(p!.get()).toBe(1)
  })
})

// ─── integration: subscribers attached via the resolved prop ──────────

describe('resolvePropSignal — subscriber integration', () => {
  it('subscribers attached via the resolved prop fire on setProp', () => {
    const o = obj({ a: 1, b: 2 })
    Object.assign(o, { __id: 'home.form' })
    register({ form: o })

    const calls: number[] = []
    resolvePropSignal('home.form.a')!.subscribe((v) => calls.push(v as number))

    o.setProp('a', 99)

    expect(calls).toEqual([1, 99])
  })
})
