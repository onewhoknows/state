// @vitest-environment jsdom
// src/runtime/hydrate.test.ts

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { hydrate } from './hydrate.ts'
import { register, clearRegistry } from './registry.ts'
import { signal } from '../fe/signal.ts'
import { arr } from '../fe/arr/arr.ts'
import { computed } from '../fe/computed.ts'
import { obj } from '../fe/obj/obj.ts'


beforeEach(() => {
  clearRegistry()
  document.body.innerHTML = ''
})

function setStateScript(data: unknown): void {
  const script = document.createElement('script')
  script.type = 'application/json'
  script.id = 'onewhoknows-state'
  script.textContent = JSON.stringify(data)
  document.body.appendChild(script)
}

describe('hydrate — script lookup', () => {
  it('is a no-op when the state script is missing', () => {
    expect(() => hydrate()).not.toThrow()
  })

  it('is a no-op when the state script is empty', () => {
    const script = document.createElement('script')
    // jsdom executes classic scripts on append. type="application/json" marks
    // this as a data block per HTML spec — no execution, just data.
    script.type = 'application/json'
    script.id = 'onewhoknows-state'
    script.textContent = ''
    document.body.appendChild(script)
    expect(() => hydrate()).not.toThrow()
  })

  it('logs an error and returns on invalid JSON', () => {
    const script = document.createElement('script')
    // Must set type BEFORE appendChild — jsdom decides whether to execute
    // based on the type attribute at connection time. Without this, the
    // invalid-JSON text is parsed as classic JS and throws an uncaught
    // SyntaxError (which Vitest reports as an unhandled exception), never
    // reaching hydrate()'s try/catch.
    script.type = 'application/json'
    script.id = 'onewhoknows-state'
    script.textContent = '{not json'
    document.body.appendChild(script)

    const spy = vi.spyOn(console, 'error').mockImplementation(() => { })
    hydrate()
    expect(spy).toHaveBeenCalled()
    spy.mockRestore()
  })
})

describe('hydrate — dispatch by kind', () => {
  it('hydrates a signal', () => {
    const s = signal('initial')
    Object.assign(s, { __id: 'test.sig' })
    register({ sig: s })
    setStateScript({ 'test.sig': 'hydrated' })

    hydrate()

    expect(s.get()).toBe('hydrated')
  })

  it('hydrates an array signal', () => {
    // Covers hydrate.ts:33 — the `else if (source.__kind === 'array')` branch.
    const a = arr<{ id: string }>([])
    Object.assign(a, { __id: 'test.arr' })
    register({ arr: a })
    setStateScript({ 'test.arr': [{ id: 'a' }, { id: 'b' }] })

    hydrate()

    expect(a.get()).toEqual([{ id: 'a' }, { id: 'b' }])
  })

  it('skips unregistered ids', () => {
    setStateScript({ 'unknown.id': 'value' })
    expect(() => hydrate()).not.toThrow()
  })

  it('does not touch computed signals', () => {
    const c = computed(() => 'computed-value')
    Object.assign(c, { __id: 'test.comp' })
    register({ comp: c })
    setStateScript({ 'test.comp': 'should-be-ignored' })

    hydrate()

    expect(c.get()).toBe('computed-value')
  })

  it('hydrates multiple entries in one pass', () => {
    const s = signal('a')
    Object.assign(s, { __id: 'test.sig' })
    const a = arr<number>([])
    Object.assign(a, { __id: 'test.arr' })
    register({ s, a })
    setStateScript({ 'test.sig': 'b', 'test.arr': [1, 2, 3] })

    hydrate()

    expect(s.get()).toBe('b')
    expect(a.get()).toEqual([1, 2, 3])
  })

  it('hydrates an object signal', () => {
    // Covers hydrate.ts:35-36 — the `else if (source.__kind === 'object')` branch.
    const o = obj<{ a: number; b: number }>({ a: 0, b: 0 })
    Object.assign(o, { __id: 'test.obj' })
    register({ obj: o })
    setStateScript({ 'test.obj': { a: 1, b: 2 } })

    hydrate()

    expect(o.get()).toEqual({ a: 1, b: 2 })
  })
})
