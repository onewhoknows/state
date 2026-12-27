// @vitest-environment jsdom

// src/runtime/wireElement.test.ts

import { signal } from '../../fe/signal.ts'
import { wireElement } from './wireElement.ts'
import { register, clearRegistry } from '../registry.ts'
import { eventListener } from '../../fe/eventListener.ts'
import { mountListener } from '../../fe/mountListener.ts'
import { describe, it, expect, beforeEach, vi } from 'vitest'

beforeEach(() => {
  clearRegistry()
  document.body.innerHTML = ''
})

describe('wireElement — wiring marker', () => {
  it('marks the element with data-state-wired', () => {
    const el = document.createElement('div')
    wireElement(el)
    expect(el.hasAttribute('data-state-wired')).toBe(true)
  })

  it('is idempotent — second call is a no-op', () => {
    const handler = vi.fn()
    const a = Object.assign(eventListener((e: Event) => handler(e)), { __id: 'home.click' } as const)
    register({ click: a })
    const el = document.createElement('button')
    el.setAttribute('data-state-on-click', JSON.stringify({ id: 'home.click', beArgs: [] }))
    wireElement(el)
    wireElement(el)
    el.dispatchEvent(new Event('click'))
    expect(handler).toHaveBeenCalledTimes(1)
  })
})

describe('wireElement — ordering', () => {
  it('runs wireSet before wireText — text uses the set value on first render', () => {
    const name = Object.assign(signal(''), { __id: 'home.name' } as const)
    register({ name })
    const el = document.createElement('div')
    el.setAttribute('data-state-set-home.name', JSON.stringify('Alice'))
    el.setAttribute('data-state-text', 'home.name')
    wireElement(el)
    expect(el.textContent).toBe('Alice')
  })

  it('runs wireOnMount last — mount action sees the wired element', () => {
    const msg = Object.assign(signal('initial'), { __id: 'home.msg' } as const)
    register({ msg })

    const seen: string[] = []
    const install = Object.assign(
      mountListener(({ el }) => { seen.push(el.textContent ?? '') }),
      { __id: 'home.install' } as const,
    )
    register({ install })

    const el = document.createElement('div')
    el.setAttribute('data-state-text', 'home.msg')
    el.setAttribute('data-state-on-mount', JSON.stringify({ id: 'home.install', beArgs: [] }))
    wireElement(el)

    expect(seen).toEqual(['initial'])
  })
})

describe('wireElement — combined', () => {
  it('wires text + attribute + on together', () => {
    const num = Object.assign(signal(0), { __id: 'home.num' } as const)
    const isPos = Object.assign(signal(false), { __id: 'home.isPos' } as const)
    const clickHandler = vi.fn()
    const clickAction = Object.assign(eventListener(clickHandler), { __id: 'home.click' } as const)
    register({ num, isPos, click: clickAction })
    const el = document.createElement('button')
    el.setAttribute('data-state-text', 'home.num')
    el.setAttribute('data-state-attribute', JSON.stringify({ condition: 'home.isPos', name: 'class', value: 'positive' }))
    el.setAttribute('data-state-on-click', JSON.stringify({ id: 'home.click', beArgs: [] }))
    wireElement(el)
    expect(el.textContent).toBe('0')
    expect(el.getAttribute('class')).toBeNull()
    num.set(5)
    expect(el.textContent).toBe('5')
    isPos.set(true)
    expect(el.getAttribute('class')).toBe('positive')
    el.dispatchEvent(new Event('click'))
    expect(clickHandler).toHaveBeenCalledTimes(1)
  })
})
