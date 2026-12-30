// @vitest-environment jsdom
// src/runtime/runOnPageLoad/reapplyState.test.ts

import { describe, it, expect, beforeEach } from 'vitest'
import { reapplyState } from './reapplyState.ts'
import { register, clearRegistry } from '../registry.ts'
import { signal } from '../../fe/signal.ts'

beforeEach(() => {
  clearRegistry()
  document.body.innerHTML = ''
})

describe('reapplyState — full re-application', () => {
  it('re-applies text, model, html, and attribute bindings in one pass', () => {
    const msg = Object.assign(signal('hello'), { __id: 'test.msg' } as const)
    const num = Object.assign(signal('42'), { __id: 'test.num' } as const)
    const content = Object.assign(signal('<b>x</b>'), { __id: 'test.html' } as const)
    const flag = Object.assign(signal(true), { __id: 'test.flag' } as const)
    register({ msg, num, content, flag })

    const textEl = document.createElement('span')
    textEl.setAttribute('data-state-text', 'test.msg')
    textEl.textContent = 'stale'

    const modelEl = document.createElement('input')
    modelEl.setAttribute('data-state-model', 'test.num')
    modelEl.value = ''

    const htmlEl = document.createElement('div')
    htmlEl.setAttribute('data-state-html', 'test.html')
    htmlEl.innerHTML = ''

    const attrEl = document.createElement('p')
    attrEl.setAttribute('data-state-attribute', JSON.stringify({ condition: 'test.flag', name: 'hidden', value: '' }))

    document.body.append(textEl, modelEl, htmlEl, attrEl)

    reapplyState()

    expect(textEl.textContent).toBe('hello')
    expect(modelEl.value).toBe('42')
    expect(htmlEl.innerHTML).toBe('<b>x</b>')
    expect(attrEl.hasAttribute('hidden')).toBe(true)
  })
})

describe('reapplyState — DOM traversal', () => {
  it('walks deeply-nested elements', () => {
    const s = Object.assign(signal('deep'), { __id: 'test.deep' } as const)
    register({ deep: s })

    const outer = document.createElement('div')
    const middle = document.createElement('section')
    const inner = document.createElement('span')
    inner.setAttribute('data-state-text', 'test.deep')
    inner.textContent = ''
    middle.appendChild(inner)
    outer.appendChild(middle)
    document.body.appendChild(outer)

    reapplyState()

    expect(inner.textContent).toBe('deep')
  })

  it('re-applies to multiple elements of the same binding type', () => {
    const a = Object.assign(signal('A'), { __id: 'test.a' } as const)
    const b = Object.assign(signal('B'), { __id: 'test.b' } as const)
    register({ a, b })

    const spanA = document.createElement('span')
    spanA.setAttribute('data-state-text', 'test.a')
    spanA.textContent = ''

    const spanB = document.createElement('span')
    spanB.setAttribute('data-state-text', 'test.b')
    spanB.textContent = ''

    document.body.append(spanA, spanB)

    reapplyState()

    expect(spanA.textContent).toBe('A')
    expect(spanB.textContent).toBe('B')
  })

  it('skips elements with no state bindings (no-op for plain elements)', () => {
    const div = document.createElement('div')
    div.textContent = 'plain'
    document.body.appendChild(div)

    reapplyState()

    expect(div.textContent).toBe('plain')
  })

  it('handles an empty body without error', () => {
    expect(() => reapplyState()).not.toThrow()
  })
})
