// @vitest-environment jsdom

// src/runtime/wireSetAttribute.test.ts

import { describe, it, expect, beforeEach } from 'vitest'
import { wireSetAttribute } from './wireSetAttribute.ts'
import { register, clearRegistry } from '../registry.ts'
import { signal } from '../../fe/signal.ts'
import { computed } from '../../fe/computed.ts'
import { eventListener } from '../../fe/eventListener.ts'

beforeEach(() => {
  clearRegistry()
  document.body.innerHTML = ''
})

describe('wireSetAttribute — static value', () => {
  it('sets attribute when condition is true', () => {
    const flag = Object.assign(signal(true), { __id: 'home.isPos' } as const)
    register({ isPos: flag })
    const el = document.createElement('div')
    el.setAttribute('data-state-attribute', JSON.stringify({ condition: 'home.isPos', name: 'class', value: 'positive' }))
    wireSetAttribute(el)
    expect(el.getAttribute('class')).toBe('positive')
  })

  it('removes attribute when condition is false', () => {
    const flag = Object.assign(signal(false), { __id: 'home.isPos' } as const)
    register({ isPos: flag })
    const el = document.createElement('div')
    el.setAttribute('class', 'existing')
    el.setAttribute('data-state-attribute', JSON.stringify({ condition: 'home.isPos', name: 'class', value: 'positive' }))
    wireSetAttribute(el)
    expect(el.getAttribute('class')).toBeNull()
  })

  it('toggles attribute on signal change', () => {
    const flag = Object.assign(signal(false), { __id: 'home.isPos' } as const)
    register({ isPos: flag })
    const el = document.createElement('div')
    el.setAttribute('data-state-attribute', JSON.stringify({ condition: 'home.isPos', name: 'class', value: 'positive' }))
    wireSetAttribute(el)
    flag.set(true)
    expect(el.getAttribute('class')).toBe('positive')
    flag.set(false)
    expect(el.getAttribute('class')).toBeNull()
  })

  it('handles empty attribute values', () => {
    const flag = Object.assign(signal(true), { __id: 'home.disabled' } as const)
    register({ disabled: flag })
    const el = document.createElement('button')
    el.setAttribute('data-state-attribute', JSON.stringify({ condition: 'home.disabled', name: 'disabled', value: '' }))
    wireSetAttribute(el)
    expect(el.hasAttribute('disabled')).toBe(true)
  })

  it('handles | in attribute values', () => {
    const flag = Object.assign(signal(true), { __id: 'home.flag' } as const)
    register({ flag })
    const el = document.createElement('div')
    el.setAttribute('data-state-attribute', JSON.stringify({ condition: 'home.flag', name: 'title', value: 'hello|world' }))
    wireSetAttribute(el)
    expect(el.getAttribute('title')).toBe('hello|world')
  })
})

describe('wireSetAttribute — dynamic value', () => {
  it('sets attribute using value signal when condition is true', () => {
    const flag = Object.assign(signal(true), { __id: 'home.isPos' } as const)
    const title = Object.assign(signal('initial'), { __id: 'home.title' } as const)
    register({ isPos: flag, title })
    const el = document.createElement('div')
    el.setAttribute('data-state-attribute', JSON.stringify({ condition: 'home.isPos', name: 'title', valueSignal: 'home.title' }))
    wireSetAttribute(el)
    expect(el.getAttribute('title')).toBe('initial')
  })

  it('updates attribute when value signal changes while condition is true', () => {
    const flag = Object.assign(signal(true), { __id: 'home.isPos' } as const)
    const title = Object.assign(signal('a'), { __id: 'home.title' } as const)
    register({ isPos: flag, title })
    const el = document.createElement('div')
    el.setAttribute('data-state-attribute', JSON.stringify({ condition: 'home.isPos', name: 'title', valueSignal: 'home.title' }))
    wireSetAttribute(el)
    title.set('b')
    expect(el.getAttribute('title')).toBe('b')
  })

  it('does not update attribute when value changes while condition is false', () => {
    const flag = Object.assign(signal(false), { __id: 'home.isPos' } as const)
    const title = Object.assign(signal('a'), { __id: 'home.title' } as const)
    register({ isPos: flag, title })
    const el = document.createElement('div')
    el.setAttribute('data-state-attribute', JSON.stringify({ condition: 'home.isPos', name: 'title', valueSignal: 'home.title' }))
    wireSetAttribute(el)
    title.set('b')
    expect(el.getAttribute('title')).toBeNull()
  })

  it('skips when value signal is not found', () => {
    const flag = Object.assign(signal(true), { __id: 'home.isPos' } as const)
    register({ isPos: flag })
    const el = document.createElement('div')
    el.setAttribute('data-state-attribute', JSON.stringify({ condition: 'home.isPos', name: 'title', valueSignal: 'nonexistent' }))
    expect(() => wireSetAttribute(el)).not.toThrow()
  })

  it('skips when value signal is an action', () => {
    const flag = Object.assign(signal(true), { __id: 'home.isPos' } as const)
    const a = Object.assign(eventListener(() => { }), { __id: 'home.fn' } as const)
    register({ isPos: flag, fn: a })
    const el = document.createElement('div')
    el.setAttribute('data-state-attribute', JSON.stringify({ condition: 'home.isPos', name: 'title', valueSignal: 'home.fn' }))
    expect(() => wireSetAttribute(el)).not.toThrow()
  })
})

describe('wireSetAttribute — invalid payloads', () => {
  it('skips invalid JSON', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-attribute', 'not json')
    expect(() => wireSetAttribute(el)).not.toThrow()
  })

  it('skips non-object JSON', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-attribute', '"string"')
    expect(() => wireSetAttribute(el)).not.toThrow()
  })

  it('skips when condition is not a string', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-attribute', JSON.stringify({ condition: 123, name: 'x', value: 'y' }))
    expect(() => wireSetAttribute(el)).not.toThrow()
  })

  it('skips when name is not a string', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-attribute', JSON.stringify({ condition: 'x', name: 123, value: 'y' }))
    expect(() => wireSetAttribute(el)).not.toThrow()
  })

  it('skips when condition source is not found', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-attribute', JSON.stringify({ condition: 'nonexistent', name: 'class', value: 'test' }))
    expect(() => wireSetAttribute(el)).not.toThrow()
  })

  it('skips when condition source is an action', () => {
    const a = Object.assign(eventListener(() => { }), { __id: 'home.fn' } as const)
    register({ fn: a })
    const el = document.createElement('div')
    el.setAttribute('data-state-attribute', JSON.stringify({ condition: 'home.fn', name: 'class', value: 'test' }))
    expect(() => wireSetAttribute(el)).not.toThrow()
  })

  it('skips when neither value nor valueSignal is a string', () => {
    const flag = Object.assign(signal(true), { __id: 'home.f' } as const)
    register({ f: flag })
    const el = document.createElement('div')
    el.setAttribute('data-state-attribute', JSON.stringify({ condition: 'home.f', name: 'class', value: 123 }))
    expect(() => wireSetAttribute(el)).not.toThrow()
  })
})
