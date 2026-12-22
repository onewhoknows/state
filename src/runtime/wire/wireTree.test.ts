// @vitest-environment jsdom
// src/runtime/wireTree.test.ts

import { describe, it, expect, beforeEach } from 'vitest'
import { wireTree } from './wireTree.ts'
import { register, clearRegistry } from '../registry.ts'
import { signal } from '../../fe/signal.ts'

beforeEach(() => {
  clearRegistry()
  document.body.innerHTML = ''
})

describe('wireTree — Document root', () => {
  it('wires all state-bearing elements in the document', () => {
    const a = Object.assign(signal('a'), { __id: 'home.a' } as const)
    const b = Object.assign(signal('b'), { __id: 'home.b' } as const)
    register({ a, b })

    document.body.innerHTML = `
      <div data-state-text="home.a"></div>
      <span data-state-text="home.b"></span>
    `

    wireTree(document)

    expect(document.querySelector('div')!.textContent).toBe('a')
    expect(document.querySelector('span')!.textContent).toBe('b')
  })

  it('handles document with no state elements', () => {
    document.body.innerHTML = '<div><span>hello</span></div>'
    expect(() => wireTree(document)).not.toThrow()
  })
})

describe('wireTree — Element root', () => {
  it('wires elements in the subtree', () => {
    const s = Object.assign(signal('hello'), { __id: 'home.greeting' } as const)
    register({ greeting: s })

    const container = document.createElement('div')
    container.innerHTML = '<span data-state-text="home.greeting"></span>'
    document.body.appendChild(container)

    wireTree(container)

    expect(container.querySelector('span')!.textContent).toBe('hello')
  })

  it('wires the root itself if it has state attributes', () => {
    const s = Object.assign(signal('root'), { __id: 'home.root' } as const)
    register({ root: s })

    const el = document.createElement('div')
    el.setAttribute('data-state-text', 'home.root')
    document.body.appendChild(el)

    wireTree(el)

    expect(el.textContent).toBe('root')
  })

  it('does not wire elements outside the root subtree', () => {
    const s = Object.assign(signal('hello'), { __id: 'home.greeting' } as const)
    register({ greeting: s })

    document.body.innerHTML = `
      <div id="outside" data-state-text="home.greeting"></div>
      <div id="container">
        <span data-state-text="home.greeting"></span>
      </div>
    `

    wireTree(document.getElementById('container')!)

    expect(document.getElementById('outside')!.textContent).toBe('')
    expect(document.querySelector('#container span')!.textContent).toBe('hello')
  })
})
