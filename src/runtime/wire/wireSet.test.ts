// @vitest-environment jsdom

// src/runtime/wireSet.test.ts

import { describe, it, expect, beforeEach } from 'vitest'
import { wireSet } from './wireSet.ts'
import { register, clearRegistry } from '../registry.ts'
import { signal } from '../../fe/signal.ts'
import { computed } from '../../fe/computed.ts'
import { eventListener } from '../../fe/eventListener.ts'

beforeEach(() => {
  clearRegistry()
  document.body.innerHTML = ''
})

describe('wireSet', () => {
  it('sets a signal from a data-state-set-<id> attribute', () => {
    const name = Object.assign(signal(''), { __id: 'home.name' } as const)
    register({ name })
    const el = document.createElement('div')
    el.setAttribute('data-state-set-home.name', JSON.stringify('Alice'))
    wireSet(el)
    expect(name.get()).toBe('Alice')
  })

  it('handles multiple set signals on one element', () => {
    const a = Object.assign(signal(''), { __id: 'home.a' } as const)
    const b = Object.assign(signal(0), { __id: 'home.b' } as const)
    register({ a, b })
    const el = document.createElement('div')
    el.setAttribute('data-state-set-home.a', JSON.stringify('hello'))
    el.setAttribute('data-state-set-home.b', JSON.stringify(42))
    wireSet(el)
    expect(a.get()).toBe('hello')
    expect(b.get()).toBe(42)
  })

  it('skips invalid JSON value', () => {
    const name = Object.assign(signal('keep'), { __id: 'home.name' } as const)
    register({ name })
    const el = document.createElement('div')
    el.setAttribute('data-state-set-home.name', 'not json')
    wireSet(el)
    expect(name.get()).toBe('keep')
  })

  it('skips when the signal id is not found', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-set-nonexistent', JSON.stringify('x'))
    expect(() => wireSet(el)).not.toThrow()
  })

  it('skips when the source is not a signal (computed)', () => {
    const c = Object.assign(computed(() => 'x'), { __id: 'home.c' } as const)
    register({ c })
    const el = document.createElement('div')
    el.setAttribute('data-state-set-home.c', JSON.stringify('y'))
    expect(() => wireSet(el)).not.toThrow()
  })

  it('skips when the source is an action', () => {
    const a = Object.assign(eventListener(() => { }), { __id: 'home.fn' } as const)
    register({ fn: a })
    const el = document.createElement('div')
    el.setAttribute('data-state-set-home.fn', JSON.stringify('x'))
    expect(() => wireSet(el)).not.toThrow()
  })

  it('skips empty signal id suffix (data-state-set- with nothing after)', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-set-', JSON.stringify('x'))
    expect(() => wireSet(el)).not.toThrow()
  })

  it('skips empty attribute value', () => {
    const name = Object.assign(signal('keep'), { __id: 'home.name' } as const)
    register({ name })
    const el = document.createElement('div')
    el.setAttribute('data-state-set-home.name', '')
    wireSet(el)
    expect(name.get()).toBe('keep')
  })
})
