// @vitest-environment jsdom
// src/runtime/runOnPageLoad/reapplyHtml.test.ts

import { describe, it, expect, beforeEach } from 'vitest'
import { reapplyHtml } from './reapplyHtml.ts'
import { register, clearRegistry } from '../registry.ts'
import { signal } from '../../fe/signal.ts'

beforeEach(() => {
  clearRegistry()
  document.body.innerHTML = ''
})

describe('reapplyHtml — happy path', () => {
  it('writes the signal value to el.innerHTML', () => {
    const s = Object.assign(signal('<b>hello</b>'), { __id: 'test.html' } as const)
    register({ html: s })

    const el = document.createElement('div')
    el.setAttribute('data-state-html', 'test.html')
    el.innerHTML = ''  // hot-reload reset this

    reapplyHtml(el)

    expect(el.innerHTML).toBe('<b>hello</b>')
  })

  it('parses HTML into DOM elements', () => {
    const s = Object.assign(signal('<p>First</p><p>Second</p>'), { __id: 'test.html' } as const)
    register({ html: s })

    const el = document.createElement('div')
    el.setAttribute('data-state-html', 'test.html')

    reapplyHtml(el)

    const paragraphs = el.querySelectorAll('p')
    expect(paragraphs).toHaveLength(2)
    expect(paragraphs[0]!.textContent).toBe('First')
    expect(paragraphs[1]!.textContent).toBe('Second')
  })

  it('handles plain text (no tags)', () => {
    const s = Object.assign(signal('plain text'), { __id: 'test.html' } as const)
    register({ html: s })

    const el = document.createElement('div')
    el.setAttribute('data-state-html', 'test.html')

    reapplyHtml(el)

    expect(el.innerHTML).toBe('plain text')
  })

  it('handles empty string (clears innerHTML)', () => {
    const s = Object.assign(signal(''), { __id: 'test.html' } as const)
    register({ html: s })

    const el = document.createElement('div')
    el.setAttribute('data-state-html', 'test.html')
    el.innerHTML = '<b>stale</b>'

    reapplyHtml(el)

    expect(el.innerHTML).toBe('')
  })

  it('handles numeric values (converts to string)', () => {
    const s = Object.assign(signal(42), { __id: 'test.num' } as const)
    register({ num: s })

    const el = document.createElement('div')
    el.setAttribute('data-state-html', 'test.num')

    reapplyHtml(el)

    expect(el.innerHTML).toBe('42')
  })
})

describe('reapplyHtml — no-op cases', () => {
  it('is a no-op when the attribute is absent', () => {
    const el = document.createElement('div')
    el.innerHTML = '<b>preserve</b>'

    reapplyHtml(el)

    expect(el.innerHTML).toBe('<b>preserve</b>')
  })

  it('skips __each-item__ bindings', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-html', '__each-item__:a:body')
    el.innerHTML = '<b>from reconcile</b>'

    reapplyHtml(el)

    expect(el.innerHTML).toBe('<b>from reconcile</b>')
  })

  it('is a no-op when the id is not in the registry', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-html', 'nonexistent.id')
    el.innerHTML = '<b>old</b>'

    reapplyHtml(el)

    expect(el.innerHTML).toBe('<b>old</b>')
  })

  it('is a no-op when the source is an action (not subscribable)', () => {
    const action = Object.assign(() => { }, { __kind: 'action' as const, __id: 'test.act' })
    register({ act: action as never })

    const el = document.createElement('div')
    el.setAttribute('data-state-html', 'test.act')
    el.innerHTML = '<b>old</b>'

    reapplyHtml(el)

    expect(el.innerHTML).toBe('<b>old</b>')
  })
})
