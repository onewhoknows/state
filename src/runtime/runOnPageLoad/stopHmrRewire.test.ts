// @vitest-environment jsdom
// src/runtime/runOnPageLoad/stopHmrRewire.test.ts

import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { stopHmrRewire } from './stopHmrRewire.ts'
import { installHmrRewire } from './installHmrRewire.ts'
import { state } from './state.ts'
import { register, clearRegistry } from '../registry.ts'
import { signal } from '../../fe/signal.ts'

beforeEach(() => {
  stopHmrRewire()
  clearRegistry()
  document.body.innerHTML = ''
})

afterEach(() => {
  stopHmrRewire()
})

const flushObserver = () => new Promise<void>((resolve) => setTimeout(resolve, 0))

describe('stopHmrRewire', () => {
  it('is a no-op when no observer is installed', () => {
    expect(() => stopHmrRewire()).not.toThrow()
    expect(state.hmrObserver).toBeNull()
  })

  it('disconnects an installed observer and clears state.hmrObserver', () => {
    installHmrRewire(true)
    expect(state.hmrObserver).not.toBeNull()

    stopHmrRewire()

    expect(state.hmrObserver).toBeNull()
  })

  it('can be called multiple times safely', () => {
    installHmrRewire(true)
    stopHmrRewire()
    stopHmrRewire()
    stopHmrRewire()

    expect(state.hmrObserver).toBeNull()
  })

  it('after stop, added elements are no longer wired', async () => {
    const s = Object.assign(signal('reapplied'), { __id: 'test.msg' } as const)
    register({ msg: s })

    installHmrRewire(true)
    stopHmrRewire()

    const span = document.createElement('span')
    span.setAttribute('data-state-text', 'test.msg')
    document.body.appendChild(span)

    await flushObserver()

    // Observer was disconnected before the span was added — no wiring
    expect(span.textContent).toBe('')
    expect(span.hasAttribute('data-state-wired')).toBe(false)
  })
})
