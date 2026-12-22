// @vitest-environment jsdom

// src/runtime/wireModel.test.ts

import { describe, it, expect, beforeEach } from 'vitest'
import { wireModel } from './wireModel.ts'
import { register, clearRegistry } from '../registry.ts'
import { signal } from '../../fe/signal.ts'
import { computed } from '../../fe/computed.ts'

beforeEach(() => {
  clearRegistry()
  document.body.innerHTML = ''
})

describe('wireModel', () => {
  it('sets input value from signal on wire', () => {
    const name = Object.assign(signal('initial'), { __id: 'home.name' } as const)
    register({ name })
    const input = document.createElement('input')
    input.setAttribute('data-state-model', 'home.name')
    wireModel(input)
    expect(input.value).toBe('initial')
  })

  it('updates signal when input fires input event', () => {
    const name = Object.assign(signal(''), { __id: 'home.name' } as const)
    register({ name })
    const input = document.createElement('input')
    input.setAttribute('data-state-model', 'home.name')
    wireModel(input)
    input.value = 'typed'
    input.dispatchEvent(new Event('input'))
    expect(name.get()).toBe('typed')
  })

  it('updates input value when signal changes', () => {
    const name = Object.assign(signal('a'), { __id: 'home.name' } as const)
    register({ name })
    const input = document.createElement('input')
    input.setAttribute('data-state-model', 'home.name')
    wireModel(input)
    name.set('b')
    expect(input.value).toBe('b')
  })

  it('works with textarea', () => {
    const bio = Object.assign(signal('hello'), { __id: 'home.bio' } as const)
    register({ bio })
    const ta = document.createElement('textarea')
    ta.setAttribute('data-state-model', 'home.bio')
    wireModel(ta)
    expect(ta.value).toBe('hello')
  })

  it('skips when source not found', () => {
    const input = document.createElement('input')
    input.setAttribute('data-state-model', 'nonexistent')
    expect(() => wireModel(input)).not.toThrow()
  })

  it('skips when source is computed', () => {
    const c = Object.assign(computed(() => 'x'), { __id: 'home.c' } as const)
    register({ c })
    const input = document.createElement('input')
    input.setAttribute('data-state-model', 'home.c')
    wireModel(input)
    expect(input.value).toBe('')
  })

  it('skips when element is not input or textarea', () => {
    const name = Object.assign(signal('x'), { __id: 'home.name' } as const)
    register({ name })
    const div = document.createElement('div')
    div.setAttribute('data-state-model', 'home.name')
    expect(() => wireModel(div)).not.toThrow()
  })

  it('coerces null/undefined signal values to empty string', () => {
    const name = Object.assign(signal<string | null | undefined>(null), { __id: 'home.name' } as const)
    register({ name })
    const input = document.createElement('input')
    input.setAttribute('data-state-model', 'home.name')
    wireModel(input)
    expect(input.value).toBe('')

    name.set(undefined)
    expect(input.value).toBe('')
  })
})
