// @vitest-environment jsdom
// src/runtime/runOnPageLoad.test.ts

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { runOnPageLoad } from './runOnPageLoad.ts'
import { register, clearRegistry } from './registry.ts'
import { signal } from '../fe/signal.ts'

beforeEach(() => {
  clearRegistry()
  document.body.innerHTML = ''
  document.head.innerHTML = ''
})

afterEach(() => {
  vi.unstubAllGlobals()
  Object.defineProperty(document, 'readyState', {
    configurable: true,
    get: () => 'complete',
  })
})

describe('runOnPageLoad — happy path', () => {
  it('hydrates signals and wires the document', async () => {
    const s = Object.assign(signal(0), { __id: 'home.num' } as const)
    register({ num: s })

    document.body.innerHTML = `
      <script id="onewhoknows-state" type="application/json">{"home.num": 42}</script>
      <span data-state-text="home.num"></span>
    `

    await runOnPageLoad()

    expect(s.get()).toBe(42)
    expect(document.querySelector('span')!.textContent).toBe('42')
  })

  it('awaits DOMContentLoaded when readyState is loading', async () => {
    Object.defineProperty(document, 'readyState', {
      configurable: true,
      get: () => 'loading',
    })

    const s = Object.assign(signal(0), { __id: 'home.num' } as const)
    register({ num: s })
    document.body.innerHTML = `<span data-state-text="home.num"></span>`

    const promise = runOnPageLoad()

    document.dispatchEvent(new Event('DOMContentLoaded'))
    await promise

    expect(document.querySelector('span')!.textContent).toBe('0')
  })

  it('runs immediately when readyState is complete', async () => {
    Object.defineProperty(document, 'readyState', {
      configurable: true,
      get: () => 'complete',
    })

    const s = Object.assign(signal('hi'), { __id: 'home.msg' } as const)
    register({ msg: s })
    document.body.innerHTML = `<span data-state-text="home.msg"></span>`

    await runOnPageLoad()

    expect(document.querySelector('span')!.textContent).toBe('hi')
  })
})

describe('runOnPageLoad — no document', () => {
  it('returns early when document is undefined', async () => {
    vi.stubGlobal('document', undefined)
    await expect(runOnPageLoad()).resolves.toBeUndefined()
  })
})
