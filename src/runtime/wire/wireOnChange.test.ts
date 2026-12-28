// @vitest-environment jsdom
// src/runtime/wire/wireOnChange.test.ts

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { wireOnChange } from './wireOnChange.ts'
import { register, clearRegistry } from '../registry.ts'
import { setEachState } from '../eachState.ts'
import { signal } from '../../fe/signal.ts'
import { changeListener } from '../../fe/changeListener.ts'
import type { ChangeContext, EachItemAccessor } from '../../types.ts'
import { eventListener } from '../../fe/eventListener.ts'

beforeEach(() => {
  clearRegistry()
  document.body.innerHTML = ''
})

function setupChild(el: Element, keyValue: string): Element {
  const wrapper = document.createElement('div')
  wrapper.setAttribute('data-state-each', 'test.list')
  wrapper.setAttribute('data-state-key', 'id')

  const child = document.createElement('div')
  child.setAttribute('data-each-item', keyValue)
  child.appendChild(el)
  wrapper.appendChild(child)
  document.body.appendChild(wrapper)

  setEachState(wrapper, {
    listId: 'test.list',
    keyField: 'id',
    template: null,
    records: new Map([
      [keyValue, { item: undefined, index: -1, elements: [child], bindings: [] }],
    ]),
  })

  return wrapper
}

describe('wireOnChange — basic', () => {
  it('calls the changeListener with a ChangeContext', () => {
    const handler = vi.fn()
    const a = Object.assign(changeListener(handler), { __id: 'calc.title' } as const)
    register({ title: a })

    const el = document.createElement('div')
    el.setAttribute('data-state-on-change', JSON.stringify({ id: 'calc.title' }))
    wireOnChange(el)

    expect(handler).toHaveBeenCalledTimes(1)
    const ctx = handler.mock.calls[0]![0] as ChangeContext
    expect(ctx.doc).toBe(document)
    expect(ctx.win).toBe(window)
    expect(ctx.el).toBe(el)
    expect(ctx.beArgs).toEqual({})
    expect(ctx.feEachItem).toBeUndefined()
  })

  it('fires again when a tracked signal changes', () => {
    const sum = Object.assign(signal(0), { __id: 'calc.sum' } as const)
    register({ sum })

    const handler = vi.fn(({ doc }: ChangeContext) => {
      doc.title = `Sum: ${sum.get()}`
    })
    const a = Object.assign(changeListener(handler), { __id: 'calc.title' } as const)
    register({ title: a })

    const el = document.createElement('div')
    el.setAttribute('data-state-on-change', JSON.stringify({ id: 'calc.title' }))
    wireOnChange(el)

    expect(handler).toHaveBeenCalledTimes(1)

    sum.set(5)
    expect(handler).toHaveBeenCalledTimes(2)
  })

  it('stores unsubscribe handles on the element', () => {
    const sum = Object.assign(signal(0), { __id: 'calc.sum' } as const)
    register({ sum })

    const a = Object.assign(
      changeListener(({ doc }: ChangeContext) => {
        doc.title = `Sum: ${sum.get()}`
      }),
      { __id: 'calc.title' } as const,
    )
    register({ title: a })

    const el = document.createElement('div')
    el.setAttribute('data-state-on-change', JSON.stringify({ id: 'calc.title' }))
    wireOnChange(el)

    const unsubs = (el as unknown as { __changeListenerUnsubs: Array<() => void> })
      .__changeListenerUnsubs
    expect(Array.isArray(unsubs)).toBe(true)
    expect(unsubs.length).toBeGreaterThan(0)
  })

  it('sets the data-state-on-change-wired marker', () => {
    const a = Object.assign(changeListener(() => { }), { __id: 'calc.title' } as const)
    register({ title: a })

    const el = document.createElement('div')
    el.setAttribute('data-state-on-change', JSON.stringify({ id: 'calc.title' }))
    wireOnChange(el)

    expect(el.hasAttribute('data-state-on-change-wired')).toBe(true)
  })

  it('is idempotent — second call is a no-op', () => {
    const handler = vi.fn()
    const a = Object.assign(changeListener(handler), { __id: 'calc.title' } as const)
    register({ title: a })

    const el = document.createElement('div')
    el.setAttribute('data-state-on-change', JSON.stringify({ id: 'calc.title' }))
    wireOnChange(el)
    wireOnChange(el)

    expect(handler).toHaveBeenCalledTimes(1)
  })
})

describe('wireOnChange — beArgs', () => {
  it('passes beArgs object into ctx.beArgs', () => {
    const handler = vi.fn()
    const a = Object.assign(changeListener(handler), { __id: 'calc.title' } as const)
    register({ title: a })

    const el = document.createElement('div')
    el.setAttribute(
      'data-state-on-change',
      JSON.stringify({ id: 'calc.title', beArgs: { prefix: 'Total:', suffix: '!' } }),
    )
    wireOnChange(el)

    const ctx = handler.mock.calls[0]![0] as ChangeContext
    expect(ctx.beArgs).toEqual({ prefix: 'Total:', suffix: '!' })
  })

  it('falls back to {} when beArgs is an array (defensive)', () => {
    const handler = vi.fn()
    const a = Object.assign(changeListener(handler), { __id: 'calc.title' } as const)
    register({ title: a })

    const el = document.createElement('div')
    el.setAttribute('data-state-on-change', JSON.stringify({ id: 'calc.title', beArgs: ['old'] }))
    wireOnChange(el)

    const ctx = handler.mock.calls[0]![0] as ChangeContext
    expect(ctx.beArgs).toEqual({})
  })
})

describe('wireOnChange — feEachItem support', () => {
  it('resolves the current item as an EachItemAccessor via ctx.feEachItem', () => {
    const list = signal([{ id: 'a', name: 'Alice', sum: 5 }])
    Object.assign(list, { __id: 'test.list' })
    register({ list })

    const handler = vi.fn()
    const a = Object.assign(changeListener(handler), { __id: 'test.log' } as const)
    register({ log: a })

    const el = document.createElement('div')
    el.setAttribute('data-state-on-change', JSON.stringify({ id: 'test.log', feEachItem: true }))
    setupChild(el, 'a')

    wireOnChange(el)

    expect(handler).toHaveBeenCalledTimes(1)
    const ctx = handler.mock.calls[0]![0] as ChangeContext
    const feEachItem = ctx.feEachItem as EachItemAccessor<{ id: string; name: string; sum: number }>
    expect(feEachItem()).toEqual({ id: 'a', name: 'Alice', sum: 5 })
    expect(feEachItem.__index).toBe(0)
  })

  it('passes beArgs object alongside feEachItem', () => {
    const list = signal([{ id: 'a', name: 'Alice' }])
    Object.assign(list, { __id: 'test.list' })
    register({ list })

    const handler = vi.fn()
    const a = Object.assign(changeListener(handler), { __id: 'test.log' } as const)
    register({ log: a })

    const el = document.createElement('div')
    el.setAttribute('data-state-on-change', JSON.stringify({ id: 'test.log', feEachItem: true, beArgs: { prefix: 'Hi' } }))
    setupChild(el, 'a')

    wireOnChange(el)

    const ctx = handler.mock.calls[0]![0] as ChangeContext
    const feEachItem = ctx.feEachItem as EachItemAccessor<{ id: string; name: string }>
    expect(feEachItem()).toEqual({ id: 'a', name: 'Alice' })
    expect(ctx.beArgs).toEqual({ prefix: 'Hi' })
  })

  it('sets feEachItem to undefined when no enclosing feEachItem exists', () => {
    const handler = vi.fn()
    const a = Object.assign(changeListener(handler), { __id: 'test.log' } as const)
    register({ log: a })

    const el = document.createElement('div')
    el.setAttribute('data-state-on-change', JSON.stringify({ id: 'test.log', feEachItem: true }))
    document.body.appendChild(el)

    wireOnChange(el)

    const ctx = handler.mock.calls[0]![0] as ChangeContext
    expect(ctx.feEachItem).toBeUndefined()
  })
})

describe('wireOnChange — invalid payloads', () => {
  it('skips invalid JSON', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-on-change', 'not json')
    expect(() => wireOnChange(el)).not.toThrow()
    expect(el.hasAttribute('data-state-on-change-wired')).toBe(false)
  })

  it('skips non-object JSON', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-on-change', '"string"')
    expect(() => wireOnChange(el)).not.toThrow()
  })

  it('skips when id is not a string', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-on-change', JSON.stringify({ id: 123 }))
    expect(() => wireOnChange(el)).not.toThrow()
  })

  it('skips when the action is not found', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-on-change', JSON.stringify({ id: 'nonexistent' }))
    expect(() => wireOnChange(el)).not.toThrow()
  })

  it('skips when the source is a signal (wrong kind)', () => {
    const s = Object.assign(signal(0), { __id: 'calc.num' } as const)
    register({ num: s })

    const el = document.createElement('div')
    el.setAttribute('data-state-on-change', JSON.stringify({ id: 'calc.num' }))
    expect(() => wireOnChange(el)).not.toThrow()
  })

  it('skips when element has no data-state-on-change attribute', () => {
    const el = document.createElement('div')
    expect(() => wireOnChange(el)).not.toThrow()
    expect(el.hasAttribute('data-state-on-change-wired')).toBe(false)
  })

  it('handles non-array return values from the action (defensive)', () => {
    const action = Object.assign(eventListener(() => { }), { __id: 'test.not-change' } as const)
    register({ notChange: action })

    const el = document.createElement('div')
    el.setAttribute('data-state-on-change', JSON.stringify({ id: 'test.not-change' }))
    wireOnChange(el)

    const unsubs = (el as unknown as { __changeListenerUnsubs: Array<() => void> })
      .__changeListenerUnsubs
    expect(unsubs).toEqual([])
  })
})
