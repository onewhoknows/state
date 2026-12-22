// @vitest-environment jsdom
// src/runtime/hydrate.test.ts

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { hydrate } from './hydrate.ts'
import { register, clearRegistry } from './registry.ts'
import { signal } from '../fe/signal.ts'
import { computed } from '../fe/computed.ts'
import { eventListener } from '../fe/eventListener.ts'

beforeEach(() => {
  clearRegistry()
  document.body.innerHTML = ''
  document.head.innerHTML = ''
})

function addStateScript(content: string | Record<string, unknown>): void {
  const script = document.createElement('script')
  script.id = 'onewhoknows-state'
  script.type = 'application/json'
  script.textContent = typeof content === 'string' ? content : JSON.stringify(content)
  document.body.appendChild(script)
}

describe('hydrate — no script', () => {
  it('does nothing when #onewhoknows-state is absent', () => {
    const s = Object.assign(signal(0), { __id: 'home.num' } as const)
    register({ num: s })

    hydrate()

    expect(s.get()).toBe(0)
  })

  it('does nothing when #onewhoknows-state has empty content', () => {
    const s = Object.assign(signal(0), { __id: 'home.num' } as const)
    register({ num: s })
    addStateScript('')

    hydrate()

    expect(s.get()).toBe(0)
  })
})

describe('hydrate — happy path', () => {
  it('sets signals to values from the state script', () => {
    const s = Object.assign(signal(0), { __id: 'home.num' } as const)
    register({ num: s })
    addStateScript({ 'home.num': 42 })

    hydrate()

    expect(s.get()).toBe(42)
  })

  it('sets multiple signals', () => {
    const a = Object.assign(signal(0), { __id: 'home.a' } as const)
    const b = Object.assign(signal(0), { __id: 'home.b' } as const)
    register({ a, b })
    addStateScript({ 'home.a': 10, 'home.b': 20 })

    hydrate()

    expect(a.get()).toBe(10)
    expect(b.get()).toBe(20)
  })

  it('skips unknown ids without throwing', () => {
    addStateScript({ 'unknown.id': 'value' })
    expect(() => hydrate()).not.toThrow()
  })
})

describe('hydrate — invalid JSON', () => {
  it('logs an error and skips hydration', () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => { })
    const s = Object.assign(signal(0), { __id: 'home.num' } as const)
    register({ num: s })
    addStateScript('not valid json {')

    hydrate()

    expect(errorSpy).toHaveBeenCalledWith(expect.stringContaining('failed to parse'))
    expect(s.get()).toBe(0)
    errorSpy.mockRestore()
  })
})

describe('hydrate — non-signal sources', () => {
  it('skips computed sources', () => {
    const num = signal(0)
    const c = Object.assign(computed(() => num.get() * 2), { __id: 'home.doubled' } as const)
    register({ doubled: c })
    addStateScript({ 'home.doubled': 999 })

    hydrate()

    // Computed recomputes from deps — the hydration value is ignored
    expect(c.get()).toBe(0)
  })

  it('skips action sources', () => {
    const a = Object.assign(eventListener(() => { }), { __id: 'home.fn' } as const)
    register({ fn: a })
    addStateScript({ 'home.fn': 'anything' })

    expect(() => hydrate()).not.toThrow()
  })
})
