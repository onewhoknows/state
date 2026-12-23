// @vitest-environment jsdom

// src/runtime/wire/wireOnChange.test.ts

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { wireOnChange } from './wireOnChange.ts'
import { register, clearRegistry } from '../registry.ts'
import { signal } from '../../fe/signal.ts'
import { changeListener } from '../../fe/changeListener.ts'

beforeEach(() => {
  clearRegistry()
  document.body.innerHTML = ''
})

describe('wireOnChange', () => {
  it('calls the listener once with a ChangeContext', () => {
    const handler = vi.fn()
    const listener = Object.assign(changeListener(handler), { __id: 'calc.title' } as const)
    register({ title: listener })

    const el = document.createElement('div')
    el.setAttribute('data-state-on-change', 'calc.title')
    wireOnChange(el)

    expect(handler).toHaveBeenCalledTimes(1)
    const ctx = handler.mock.calls[0]![0]
    expect(ctx.doc).toBe(document)
    expect(ctx.el).toBe(el)
  })

  it('fires again when a tracked signal changes', () => {
    const sum = Object.assign(signal(0), { __id: 'calc.sum' } as const)
    register({ sum })

    const handler = vi.fn(({ doc }: any) => { doc.title = `Sum: ${sum.get()}` })
    const listener = Object.assign(changeListener(handler), { __id: 'calc.title' } as const)
    register({ title: listener })

    const el = document.createElement('div')
    el.setAttribute('data-state-on-change', 'calc.title')
    wireOnChange(el)

    expect(handler).toHaveBeenCalledTimes(1)

    sum.set(5)
    expect(handler).toHaveBeenCalledTimes(2)
  })

  it('skips when the listener id is not found', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-on-change', 'nonexistent')
    expect(() => wireOnChange(el)).not.toThrow()
  })

  it('skips when the source is a signal (wrong kind)', () => {
    const s = Object.assign(signal(0), { __id: 'calc.num' } as const)
    register({ num: s })

    const el = document.createElement('div')
    el.setAttribute('data-state-on-change', 'calc.num')
    expect(() => wireOnChange(el)).not.toThrow()
  })

  it('stores unsubscribe handles on the element', () => {
    const sum = Object.assign(signal(0), { __id: 'calc.sum' } as const)
    register({ sum })

    const listener = Object.assign(
      changeListener(({ doc }: any) => { doc.title = `Sum: ${sum.get()}` }),
      { __id: 'calc.title' } as const,
    )
    register({ title: listener })

    const el = document.createElement('div')
    el.setAttribute('data-state-on-change', 'calc.title')
    wireOnChange(el)

    const unsubs = (el as any).__changeListenerUnsubs as Array<() => void>
    expect(Array.isArray(unsubs)).toBe(true)
    expect(unsubs.length).toBeGreaterThan(0)
  })

  it('sets the data-state-on-change-wired marker', () => {
    const listener = Object.assign(changeListener(() => { }), { __id: 'calc.title' } as const)
    register({ title: listener })

    const el = document.createElement('div')
    el.setAttribute('data-state-on-change', 'calc.title')
    wireOnChange(el)

    expect(el.hasAttribute('data-state-on-change-wired')).toBe(true)
  })

  it('is idempotent — second call is a no-op', () => {
    const handler = vi.fn()
    const listener = Object.assign(changeListener(handler), { __id: 'calc.title' } as const)
    register({ title: listener })

    const el = document.createElement('div')
    el.setAttribute('data-state-on-change', 'calc.title')
    wireOnChange(el)
    wireOnChange(el)

    expect(handler).toHaveBeenCalledTimes(1)
  })

  it('skips when listener action does not return an array of unsubs', () => {
    const fakeAction = Object.assign(() => { }, { __kind: 'action' as const, __id: 'calc.fake' })
    register({ fake: fakeAction as any })

    const el = document.createElement('div')
    el.setAttribute('data-state-on-change', 'calc.fake')
    wireOnChange(el)

    // No throw, unsubs stored as []
    expect((el as any).__changeListenerUnsubs).toEqual([])
  })
})
