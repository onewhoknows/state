// @vitest-environment jsdom
// src/runtime/runOnPageLoad/reapplyText.test.ts

import { describe, it, expect, beforeEach } from 'vitest'
import { reapplyText } from './reapplyText.ts'
import { register, clearRegistry } from '../registry.ts'
import { signal } from '../../fe/signal.ts'
import { computed } from '../../fe/computed.ts'

beforeEach(() => {
  clearRegistry()
  document.body.innerHTML = ''
})

describe('reapplyText — happy path', () => {
  it('writes the signal value to el.textContent', () => {
    const s = Object.assign(signal('hello'), { __id: 'test.text' } as const)
    register({ text: s })

    const el = document.createElement('span')
    el.setAttribute('data-state-text', 'test.text')
    el.textContent = ''  // hot-reload reset this

    reapplyText(el)

    expect(el.textContent).toBe('hello')
  })

  it('converts numeric values to string', () => {
    const s = Object.assign(signal(42), { __id: 'test.num' } as const)
    register({ num: s })

    const el = document.createElement('span')
    el.setAttribute('data-state-text', 'test.num')

    reapplyText(el)

    expect(el.textContent).toBe('42')
  })

  it('converts boolean values to string', () => {
    const s = Object.assign(signal(true), { __id: 'test.flag' } as const)
    register({ flag: s })

    const el = document.createElement('span')
    el.setAttribute('data-state-text', 'test.flag')

    reapplyText(el)

    expect(el.textContent).toBe('true')
  })

  it('stringifies null values as "null"', () => {
    const s = Object.assign(signal<string | null>(null), { __id: 'test.text' } as const)
    register({ text: s })

    const el = document.createElement('span')
    el.setAttribute('data-state-text', 'test.text')

    reapplyText(el)

    expect(el.textContent).toBe('null')
  })

  it('uses computed values', () => {
    const a = signal(2)
    const c = Object.assign(computed(() => a.get() * 10), { __id: 'test.sum' } as const)
    register({ sum: c })

    const el = document.createElement('span')
    el.setAttribute('data-state-text', 'test.sum')

    reapplyText(el)

    expect(el.textContent).toBe('20')
  })
})

describe('reapplyText — no-op cases', () => {
  it('is a no-op when the attribute is absent', () => {
    const el = document.createElement('span')
    el.textContent = 'preserve me'

    reapplyText(el)

    expect(el.textContent).toBe('preserve me')
  })

  it('skips __each-item__ bindings (per-row, handled by reconcile)', () => {
    const el = document.createElement('span')
    el.setAttribute('data-state-text', '__each-item__:a:name')
    el.textContent = 'from reconcile'

    reapplyText(el)

    expect(el.textContent).toBe('from reconcile')
  })

  it('is a no-op when the id is not in the registry', () => {
    const el = document.createElement('span')
    el.setAttribute('data-state-text', 'nonexistent.id')
    el.textContent = 'old'

    reapplyText(el)

    expect(el.textContent).toBe('old')
  })

  it('is a no-op when the source is an action (not subscribable)', () => {
    const action = Object.assign(() => { }, { __kind: 'action' as const, __id: 'test.act' })
    register({ act: action as never })

    const el = document.createElement('span')
    el.setAttribute('data-state-text', 'test.act')
    el.textContent = 'old'

    reapplyText(el)

    expect(el.textContent).toBe('old')
  })

  it('is a no-op when the source is an array signal', () => {
    const list = Object.assign(
      { __kind: 'array' as const, get: () => [1, 2] },
      { __id: 'test.list' },
    )
    register({ list: list as never })

    const el = document.createElement('span')
    el.setAttribute('data-state-text', 'test.list')
    el.textContent = 'old'

    reapplyText(el)

    expect(el.textContent).toBe('old')
  })
})

describe('reapplyText — multiple elements', () => {
  it('applies independently to different elements', () => {
    const a = Object.assign(signal('AAA'), { __id: 'test.a' } as const)
    const b = Object.assign(signal('BBB'), { __id: 'test.b' } as const)
    register({ a, b })

    const el_a = document.createElement('span')
    el_a.setAttribute('data-state-text', 'test.a')
    const el_b = document.createElement('span')
    el_b.setAttribute('data-state-text', 'test.b')

    reapplyText(el_a)
    reapplyText(el_b)

    expect(el_a.textContent).toBe('AAA')
    expect(el_b.textContent).toBe('BBB')
  })
})
