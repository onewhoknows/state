// @vitest-environment jsdom
// src/runtime/rewireChangeListeners.test.ts

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { rewireChangeListeners } from './rewireChangeListeners.ts'
import { wireOnChange } from './wire/wireOnChange.ts'
import { register, clearRegistry } from './registry.ts'
import { signal } from '../fe/signal.ts'
import { changeListener } from '../fe/changeListener.ts'
import type { ChangeContext } from '../types.ts'

beforeEach(() => {
  clearRegistry()
  document.body.innerHTML = ''
})

afterEach(() => {
  document.body.innerHTML = ''
})

describe('rewireChangeListeners', () => {
  it('no-op when document is undefined', () => {
    vi.stubGlobal('document', undefined)
    expect(() => rewireChangeListeners()).not.toThrow()
    vi.unstubAllGlobals()
  })

  it('does nothing when there are no on-change elements', () => {
    expect(() => rewireChangeListeners()).not.toThrow()
  })

  it('re-wires elements with the fresh listener after HMR', () => {
    const sum = Object.assign(signal(0), { __id: 'calc.sum' } as const)
    register({ sum })

    const first = vi.fn(({ doc }: ChangeContext) => { doc.title = `Old: ${sum.get()}` })
    const second = vi.fn(({ doc }: ChangeContext) => { doc.title = `New: ${sum.get()}` })
    const listener1 = Object.assign(changeListener(first), { __id: 'calc.title' } as const)
    register({ title: listener1 })

    const el = document.createElement('div')
    el.setAttribute('data-state-on-change', JSON.stringify({ id: 'calc.title' }))
    document.body.appendChild(el)
    wireOnChange(el)

    expect(first).toHaveBeenCalledTimes(1)
    first.mockClear()

    const listener2 = Object.assign(changeListener(second), { __id: 'calc.title' } as const)
    register({ title: listener2 })

    rewireChangeListeners()

    expect(first).not.toHaveBeenCalled()
    expect(second).toHaveBeenCalledTimes(1)

    second.mockClear()
    sum.set(1)
    expect(first).not.toHaveBeenCalled()
    expect(second).toHaveBeenCalledTimes(1)
  })

  it('detaches old subscriptions before re-wiring — no duplicate subscriptions', () => {
    const sum = Object.assign(signal(0), { __id: 'calc.sum' } as const)
    register({ sum })

    const first = vi.fn(({ doc }: ChangeContext) => { doc.title = `Old: ${sum.get()}` })
    const second = vi.fn(({ doc }: ChangeContext) => { doc.title = `New: ${sum.get()}` })
    const listener1 = Object.assign(changeListener(first), { __id: 'calc.title' } as const)
    register({ title: listener1 })

    const el = document.createElement('div')
    el.setAttribute('data-state-on-change', JSON.stringify({ id: 'calc.title' }))
    document.body.appendChild(el)
    wireOnChange(el)
    first.mockClear()

    const listener2 = Object.assign(changeListener(second), { __id: 'calc.title' } as const)
    register({ title: listener2 })

    rewireChangeListeners()
    second.mockClear()

    sum.set(1)
    expect(second).toHaveBeenCalledTimes(1)
  })

  it('handles multiple elements — each re-wired exactly once', () => {
    const sum = Object.assign(signal(0), { __id: 'calc.sum' } as const)
    register({ sum })

    const first = vi.fn(({ doc }: ChangeContext) => { doc.title = `Old: ${sum.get()}` })
    const second = vi.fn(({ doc }: ChangeContext) => { doc.title = `New: ${sum.get()}` })
    const listener1 = Object.assign(changeListener(first), { __id: 'calc.title' } as const)
    register({ title: listener1 })

    const el1 = document.createElement('div')
    el1.setAttribute('data-state-on-change', JSON.stringify({ id: 'calc.title' }))
    const el2 = document.createElement('div')
    el2.setAttribute('data-state-on-change', JSON.stringify({ id: 'calc.title' }))
    document.body.appendChild(el1)
    document.body.appendChild(el2)
    wireOnChange(el1)
    wireOnChange(el2)
    first.mockClear()

    const listener2 = Object.assign(changeListener(second), { __id: 'calc.title' } as const)
    register({ title: listener2 })

    rewireChangeListeners()

    expect(second).toHaveBeenCalledTimes(2)

    second.mockClear()
    sum.set(1)
    expect(second).toHaveBeenCalledTimes(1)
  })

  it('handles rewire when unsubs were never stored (missing __changeListenerUnsubs)', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-on-change', JSON.stringify({ id: 'calc.title' }))
    document.body.appendChild(el)

    expect(() => rewireChangeListeners()).not.toThrow()
  })

  it('skips rewire when the element has no matching registered listener', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-on-change', JSON.stringify({ id: 'nonexistent.listener' }))
    document.body.appendChild(el)

    expect(() => rewireChangeListeners()).not.toThrow()
    expect(el.hasAttribute('data-state-on-change-wired')).toBe(false)
  })
})
