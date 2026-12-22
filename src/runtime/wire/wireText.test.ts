// @vitest-environment jsdom
// src/runtime/wireText.test.ts

import { describe, it, expect, beforeEach } from 'vitest'
import { wireText } from './wireText.ts'
import { register, clearRegistry } from '../registry.ts'
import { signal } from '../../fe/signal.ts'
import { computed } from '../../fe/computed.ts'
import { eventListener } from '../../fe/eventListener.ts'

beforeEach(() => {
  clearRegistry()
  document.body.innerHTML = ''
})

describe('wireText', () => {
  it('wires textContent to a signal', () => {
    const s = Object.assign(signal('initial'), { __id: 'home.greeting' } as const)
    register({ greeting: s })
    const el = document.createElement('span')
    el.setAttribute('data-state-text', 'home.greeting')
    wireText(el)
    expect(el.textContent).toBe('initial')
    s.set('updated')
    expect(el.textContent).toBe('updated')
  })

  it('wires textContent to a computed', () => {
    const num = signal(1)
    const doubled = Object.assign(computed(() => num.get() * 2), { __id: 'home.doubled' } as const)
    register({ doubled })
    const el = document.createElement('span')
    el.setAttribute('data-state-text', 'home.doubled')
    wireText(el)
    expect(el.textContent).toBe('2')
    num.set(5)
    expect(el.textContent).toBe('10')
  })

  it('stringifies non-string values', () => {
    const num = Object.assign(signal(42), { __id: 'home.num' } as const)
    register({ num })
    const el = document.createElement('span')
    el.setAttribute('data-state-text', 'home.num')
    wireText(el)
    expect(el.textContent).toBe('42')
  })

  it('skips when source not found', () => {
    const el = document.createElement('span')
    el.setAttribute('data-state-text', 'nonexistent')
    expect(() => wireText(el)).not.toThrow()
  })

  it('skips when source is an action (wrong kind)', () => {
    const a = Object.assign(eventListener(() => { }), { __id: 'home.fn' } as const)
    register({ fn: a })
    const el = document.createElement('span')
    el.setAttribute('data-state-text', 'home.fn')
    wireText(el)
    expect(el.textContent).toBe('')
  })
})
