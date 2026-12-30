// @vitest-environment jsdom
// src/runtime/runOnPageLoad/reapplyModel.test.ts

import { describe, it, expect, beforeEach } from 'vitest'
import { reapplyModel } from './reapplyModel.ts'
import { register, clearRegistry } from '../registry.ts'
import { signal } from '../../fe/signal.ts'

beforeEach(() => {
  clearRegistry()
  document.body.innerHTML = ''
})

describe('reapplyModel — happy path', () => {
  it('writes the signal value to input.value', () => {
    const s = Object.assign(signal('5'), { __id: 'test.num' } as const)
    register({ num: s })

    const input = document.createElement('input')
    input.setAttribute('data-state-model', 'test.num')
    input.value = ''  // hot-reload reset this

    reapplyModel(input)

    expect(input.value).toBe('5')
  })

  it('writes the signal value to textarea.value', () => {
    const s = Object.assign(signal('hello'), { __id: 'test.bio' } as const)
    register({ bio: s })

    const ta = document.createElement('textarea')
    ta.setAttribute('data-state-model', 'test.bio')
    ta.value = ''

    reapplyModel(ta)

    expect(ta.value).toBe('hello')
  })

  it('converts numeric values to string', () => {
    const s = Object.assign(signal(42), { __id: 'test.num' } as const)
    register({ num: s })

    const input = document.createElement('input')
    input.setAttribute('data-state-model', 'test.num')

    reapplyModel(input)

    expect(input.value).toBe('42')
  })

  it('writes empty string for null values', () => {
    const s = Object.assign(signal<string | null>(null), { __id: 'test.text' } as const)
    register({ text: s })

    const input = document.createElement('input')
    input.setAttribute('data-state-model', 'test.text')
    input.value = 'old'

    reapplyModel(input)

    expect(input.value).toBe('')
  })

  it('writes empty string for undefined values', () => {
    const s = Object.assign(signal<string | undefined>(undefined), { __id: 'test.text' } as const)
    register({ text: s })

    const input = document.createElement('input')
    input.setAttribute('data-state-model', 'test.text')
    input.value = 'old'

    reapplyModel(input)

    expect(input.value).toBe('')
  })
})

describe('reapplyModel — element type restrictions', () => {
  it('is a no-op on a div (not input/textarea)', () => {
    const s = Object.assign(signal('5'), { __id: 'test.num' } as const)
    register({ num: s })

    const div = document.createElement('div')
    div.setAttribute('data-state-model', 'test.num')
    div.textContent = 'old'

    reapplyModel(div)

    // No write to div.value — value is undefined on div
    expect(div.textContent).toBe('old')
    expect((div as { value?: unknown }).value).toBeUndefined()
  })

  it('is a no-op on a span (does not throw)', () => {
    const s = Object.assign(signal('5'), { __id: 'test.num' } as const)
    register({ num: s })

    const span = document.createElement('span')
    span.setAttribute('data-state-model', 'test.num')

    expect(() => reapplyModel(span)).not.toThrow()
  })
})

describe('reapplyModel — no-op cases', () => {
  it('is a no-op when the attribute is absent', () => {
    const input = document.createElement('input')
    input.value = 'preserve me'

    reapplyModel(input)

    expect(input.value).toBe('preserve me')
  })

  it('skips __each-item__ bindings', () => {
    const input = document.createElement('input')
    input.setAttribute('data-state-model', '__each-item__:a:name')
    input.value = 'from reconcile'

    reapplyModel(input)

    expect(input.value).toBe('from reconcile')
  })

  it('is a no-op when the id is not in the registry', () => {
    const input = document.createElement('input')
    input.setAttribute('data-state-model', 'nonexistent.id')
    input.value = 'old'

    reapplyModel(input)

    expect(input.value).toBe('old')
  })

  it('is a no-op when the source is an action (not subscribable)', () => {
    const action = Object.assign(() => { }, { __kind: 'action' as const, __id: 'test.act' })
    register({ act: action as never })

    const input = document.createElement('input')
    input.setAttribute('data-state-model', 'test.act')
    input.value = 'old'

    reapplyModel(input)

    expect(input.value).toBe('old')
  })
})
