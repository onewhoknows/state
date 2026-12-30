// @vitest-environment jsdom
// src/runtime/runOnPageLoad/reapplyAttribute.test.ts

import { describe, it, expect, beforeEach } from 'vitest'
import { reapplyAttribute } from './reapplyAttribute.ts'
import { register, clearRegistry } from '../registry.ts'
import { signal } from '../../fe/signal.ts'

beforeEach(() => {
  clearRegistry()
  document.body.innerHTML = ''
})

function makeSpec(overrides?: Partial<Record<string, unknown>>): string {
  return JSON.stringify({
    condition: 'test.flag',
    name: 'hidden',
    value: '',
    ...overrides,
  })
}

describe('reapplyAttribute — happy path (condition true)', () => {
  it('sets the attribute to the static value when condition is true', () => {
    const flag = Object.assign(signal(true), { __id: 'test.flag' } as const)
    register({ flag })

    const el = document.createElement('div')
    el.setAttribute('data-state-attribute', makeSpec({ name: 'hidden', value: '' }))

    reapplyAttribute(el)

    expect(el.hasAttribute('hidden')).toBe(true)
    expect(el.getAttribute('hidden')).toBe('')
  })

  it('sets the attribute to a non-empty static value', () => {
    const flag = Object.assign(signal(true), { __id: 'test.flag' } as const)
    register({ flag })

    const el = document.createElement('div')
    el.setAttribute('data-state-attribute', makeSpec({ name: 'class', value: 'active' }))

    reapplyAttribute(el)

    expect(el.getAttribute('class')).toBe('active')
  })

  it('sets the attribute to the valueSignal value when condition is true', () => {
    const flag = Object.assign(signal(true), { __id: 'test.flag' } as const)
    const title = Object.assign(signal('Dynamic'), { __id: 'test.title' } as const)
    register({ flag, title })

    const el = document.createElement('div')
    el.setAttribute(
      'data-state-attribute',
      JSON.stringify({ condition: 'test.flag', name: 'title', valueSignal: 'test.title' }),
    )

    reapplyAttribute(el)

    expect(el.getAttribute('title')).toBe('Dynamic')
  })

  it('sets the attribute to empty string when neither value nor valueSignal is provided', () => {
    const flag = Object.assign(signal(true), { __id: 'test.flag' } as const)
    register({ flag })

    const el = document.createElement('div')
    el.setAttribute(
      'data-state-attribute',
      JSON.stringify({ condition: 'test.flag', name: 'title' }),
    )

    reapplyAttribute(el)

    expect(el.getAttribute('title')).toBe('')
  })

  it('sets the attribute to empty string when valueSignal points to a non-subscribable source', () => {
    const flag = Object.assign(signal(true), { __id: 'test.flag' } as const)
    const action = Object.assign(() => { }, { __kind: 'action' as const, __id: 'test.act' })
    register({ flag, act: action as never })

    const el = document.createElement('div')
    el.setAttribute(
      'data-state-attribute',
      JSON.stringify({ condition: 'test.flag', name: 'title', valueSignal: 'test.act' }),
    )

    reapplyAttribute(el)

    expect(el.getAttribute('title')).toBe('')
  })
})

describe('reapplyAttribute — condition false', () => {
  it('removes the attribute when condition is false', () => {
    const flag = Object.assign(signal(false), { __id: 'test.flag' } as const)
    register({ flag })

    const el = document.createElement('div')
    el.setAttribute('data-state-attribute', makeSpec({ name: 'hidden', value: '' }))
    el.setAttribute('hidden', '')  // initial state before hot-reload

    reapplyAttribute(el)

    expect(el.hasAttribute('hidden')).toBe(false)
  })

  it('removing an attribute that is already absent is a no-op', () => {
    const flag = Object.assign(signal(false), { __id: 'test.flag' } as const)
    register({ flag })

    const el = document.createElement('div')
    el.setAttribute('data-state-attribute', makeSpec({ name: 'hidden', value: '' }))

    reapplyAttribute(el)

    expect(el.hasAttribute('hidden')).toBe(false)
  })
})

describe('reapplyAttribute — no-op: malformed input', () => {
  it('is a no-op when the attribute is absent', () => {
    const el = document.createElement('div')
    expect(() => reapplyAttribute(el)).not.toThrow()
    expect(el.attributes.length).toBe(0)
  })

  it('is a no-op on invalid JSON (parse throws)', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-attribute', 'not json')
    expect(() => reapplyAttribute(el)).not.toThrow()
  })

  it('returns early when parsed is null', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-attribute', 'null')
    expect(() => reapplyAttribute(el)).not.toThrow()
  })

  it('returns early when parsed is a number', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-attribute', '42')
    expect(() => reapplyAttribute(el)).not.toThrow()
  })

  it('returns early when parsed is a string', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-attribute', '"hello"')
    expect(() => reapplyAttribute(el)).not.toThrow()
  })

  it('returns early when condition is not a string', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-attribute', JSON.stringify({ condition: 123, name: 'hidden', value: '' }))
    expect(() => reapplyAttribute(el)).not.toThrow()
    expect(el.hasAttribute('hidden')).toBe(false)
  })

  it('returns early when name is not a string', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-attribute', JSON.stringify({ condition: 'test.flag', name: 123, value: '' }))
    expect(() => reapplyAttribute(el)).not.toThrow()
  })
})

describe('reapplyAttribute — no-op: source resolution', () => {
  it('skips __each-item__ conditions', () => {
    const el = document.createElement('div')
    el.setAttribute(
      'data-state-attribute',
      JSON.stringify({ condition: '__each-item__:a:isPositive', name: 'class', value: 'positive' }),
    )

    reapplyAttribute(el)

    expect(el.hasAttribute('class')).toBe(false)
  })

  it('is a no-op when the condition source is not in the registry', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-attribute', makeSpec({ name: 'hidden', value: '' }))

    reapplyAttribute(el)

    expect(el.hasAttribute('hidden')).toBe(false)
  })

  it('is a no-op when the condition source is an action (not subscribable)', () => {
    const action = Object.assign(() => { }, { __kind: 'action' as const, __id: 'test.flag' })
    register({ flag: action as never })

    const el = document.createElement('div')
    el.setAttribute('data-state-attribute', makeSpec({ name: 'hidden', value: '' }))

    reapplyAttribute(el)

    expect(el.hasAttribute('hidden')).toBe(false)
  })
})
