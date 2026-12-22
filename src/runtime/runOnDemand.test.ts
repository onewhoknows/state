// @vitest-environment jsdom
// src/runtime/runOnDemand.test.ts

import { describe, it, expect, beforeEach } from 'vitest'
import { runOnDemand } from './runOnDemand.ts'
import { register, clearRegistry } from './registry.ts'
import { signal } from '../fe/signal.ts'

beforeEach(() => {
  clearRegistry()
  document.body.innerHTML = ''
})

describe('runOnDemand — default root', () => {
  it('wires the whole document when no root is provided', () => {
    const s = Object.assign(signal('hi'), { __id: 'home.msg' } as const)
    register({ msg: s })

    document.body.innerHTML = '<span data-state-text="home.msg"></span>'

    runOnDemand()

    expect(document.querySelector('span')!.textContent).toBe('hi')
  })
})

describe('runOnDemand — explicit root', () => {
  it('wires only the given root subtree', () => {
    const s = Object.assign(signal('x'), { __id: 'home.x' } as const)
    register({ x: s })

    document.body.innerHTML = `
      <div id="outside" data-state-text="home.x"></div>
      <div id="container"><span data-state-text="home.x"></span></div>
    `

    runOnDemand(document.getElementById('container')!)

    expect(document.getElementById('outside')!.textContent).toBe('')
    expect(document.querySelector('#container span')!.textContent).toBe('x')
  })
})
