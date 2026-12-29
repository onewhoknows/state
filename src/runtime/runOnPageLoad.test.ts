// @vitest-environment jsdom
// src/runtime/runOnPageLoad.test.ts

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { runOnPageLoad, installHmrRewire, stopHmrRewire } from './runOnPageLoad.ts'
import { register, clearRegistry } from './registry.ts'
import { signal } from '../fe/signal.ts'

beforeEach(() => {
  stopHmrRewire()
  clearRegistry()
  document.body.innerHTML = ''
  document.head.innerHTML = ''
})

afterEach(() => {
  stopHmrRewire()
  vi.unstubAllGlobals()
  Object.defineProperty(document, 'readyState', {
    configurable: true,
    get: () => 'complete',
  })
})

/** Flush MutationObserver microtasks by waiting one macrotask. */
const flushObserver = () => new Promise<void>((resolve) => setTimeout(resolve, 0))

// ─── runOnPageLoad — happy path ──────────────────────────────────────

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

// ─── runOnPageLoad — no document ─────────────────────────────────────

describe('runOnPageLoad — no document', () => {
  it('returns early when document is undefined', async () => {
    vi.stubGlobal('document', undefined)
    await expect(runOnPageLoad()).resolves.toBeUndefined()
  })
})

// ─── installHmrRewire — hot flag ─────────────────────────────────────

describe('installHmrRewire — hot flag', () => {
  it('does nothing when hot is false (production / non-Vite env)', async () => {
    const s = Object.assign(signal('initial'), { __id: 'home.msg' } as const)
    register({ msg: s })

    installHmrRewire(false)

    const span = document.createElement('span')
    span.setAttribute('data-state-text', 'home.msg')
    document.body.appendChild(span)

    await flushObserver()

    // No observer installed — span never wired, textContent stays empty
    expect(span.textContent).toBe('')
  })

  it('installs the observer when hot is truthy', async () => {
    const s = Object.assign(signal('fresh'), { __id: 'home.msg' } as const)
    register({ msg: s })

    installHmrRewire(true)

    const span = document.createElement('span')
    span.setAttribute('data-state-text', 'home.msg')
    document.body.appendChild(span)

    await flushObserver()
    expect(span.textContent).toBe('fresh')
  })

  // Note: we don't test `installHmrRewire()` with no args (default param).
  // Vitest provides a truthy stub for `import.meta.hot` — the default
  // resolves to that, so calling with no args installs the observer. The
  // two tests above explicitly cover both branches of `if (!hot) return`.
})

// ─── installHmrRewire — defensive guards ─────────────────────────────

describe('installHmrRewire — defensive guards', () => {
  it('gracefully returns when MutationObserver is undefined', () => {
    vi.stubGlobal('MutationObserver', undefined)

    expect(() => installHmrRewire(true)).not.toThrow()
  })

  it('gracefully returns when document is undefined', () => {
    vi.stubGlobal('document', undefined)

    expect(() => installHmrRewire(true)).not.toThrow()
  })

  it('gracefully returns when document.body is null', () => {
    const savedBody = document.body
    savedBody.remove()

    try {
      expect(() => installHmrRewire(true)).not.toThrow()
    } finally {
      document.documentElement.appendChild(savedBody)
    }
  })
})

// ─── installHmrRewire — core rewire behavior ─────────────────────────

describe('installHmrRewire — rewires elements added after install', () => {
  it('wires a newly-added state-bound element (simulates HMR swap)', async () => {
    installHmrRewire(true)

    const s = Object.assign(signal('fresh'), { __id: 'home.msg' } as const)
    register({ msg: s })

    const span = document.createElement('span')
    span.setAttribute('data-state-text', 'home.msg')
    document.body.appendChild(span)

    await flushObserver()

    expect(span.textContent).toBe('fresh')
  })

  it('wires deeply nested elements (subtree addition)', async () => {
    installHmrRewire(true)

    const s = Object.assign(signal('nested'), { __id: 'home.msg' } as const)
    register({ msg: s })

    const wrapper = document.createElement('div')
    const section = document.createElement('section')
    const span = document.createElement('span')
    span.setAttribute('data-state-text', 'home.msg')
    section.appendChild(span)
    wrapper.appendChild(section)
    document.body.appendChild(wrapper)

    await flushObserver()

    expect(span.textContent).toBe('nested')
  })

  it('wires all state-bound elements when body is replaced (innerHTML swap)', async () => {
    installHmrRewire(true)

    const a = Object.assign(signal('A'), { __id: 'home.a' } as const)
    const b = Object.assign(signal('B'), { __id: 'home.b' } as const)
    register({ a, b })

    document.body.innerHTML = `
      <span data-state-text="home.a"></span>
      <span data-state-text="home.b"></span>
    `

    await flushObserver()

    const spans = document.querySelectorAll('span')
    expect(spans[0]!.textContent).toBe('A')
    expect(spans[1]!.textContent).toBe('B')
  })

  it('wires an element with data-state-model (input value)', async () => {
    installHmrRewire(true)

    const s = Object.assign(signal('42'), { __id: 'home.num' } as const)
    register({ num: s })

    const input = document.createElement('input')
    input.setAttribute('data-state-model', 'home.num')
    document.body.appendChild(input)

    await flushObserver()

    expect((input as HTMLInputElement).value).toBe('42')
  })
})

// ─── installHmrRewire — idempotency and double-wire protection ──────

describe('installHmrRewire — idempotency and double-wire protection', () => {
  it('skips already-wired elements (marker prevents double-wiring)', async () => {
    const s = Object.assign(signal('initial'), { __id: 'home.msg' } as const)
    register({ msg: s })

    const span = document.createElement('span')
    span.setAttribute('data-state-text', 'home.msg')
    span.setAttribute('data-state-wired', '')  // pre-wired
    document.body.appendChild(span)

    installHmrRewire(true)
    await flushObserver()

    // No wiring — the marker short-circuited wireElement
    expect(span.textContent).toBe('')
  })

  it('is idempotent — multiple install() calls do not stack observers', async () => {
    installHmrRewire(true)
    installHmrRewire(true)
    installHmrRewire(true)

    const s = Object.assign(signal('once'), { __id: 'home.msg' } as const)
    register({ msg: s })

    // Count subscribe calls — each wireText calls subscribe once
    let subscribeCalls = 0
    const originalSubscribe = s.subscribe.bind(s)
      ; (s as any).subscribe = (fn: any) => {
        subscribeCalls++
        return originalSubscribe(fn)
      }

    const span = document.createElement('span')
    span.setAttribute('data-state-text', 'home.msg')
    document.body.appendChild(span)

    await flushObserver()

    // One observer fired once — one wiring pass
    expect(subscribeCalls).toBe(1)
  })

  it('stopHmrRewire disconnects the observer', async () => {
    installHmrRewire(true)
    stopHmrRewire()

    const s = Object.assign(signal('initial'), { __id: 'home.msg' } as const)
    register({ msg: s })

    const span = document.createElement('span')
    span.setAttribute('data-state-text', 'home.msg')
    document.body.appendChild(span)

    await flushObserver()

    // Observer was disconnected before we added the span — no wiring
    expect(span.textContent).toBe('')
  })
})

// ─── installHmrRewire — edge cases ──────────────────────────────────

describe('installHmrRewire — edge cases', () => {
  it('ignores text-node additions (nodeType !== ELEMENT_NODE)', async () => {
    installHmrRewire(true)

    const textNode = document.createTextNode('hello world')
    document.body.appendChild(textNode)

    await flushObserver()

    // No crash, text node still present
    expect(textNode.textContent).toBe('hello world')
  })

  it('ignores comment-node additions', async () => {
    installHmrRewire(true)

    const comment = document.createComment('a comment')
    document.body.appendChild(comment)

    await flushObserver()

    // No crash, comment still present
    expect(comment.nodeType).toBe(8)
  })

  it('does nothing for elements with no state attributes (wireTree no-op)', async () => {
    installHmrRewire(true)

    const div = document.createElement('div')
    div.textContent = 'plain'
    document.body.appendChild(div)

    await flushObserver()

    // The div should NOT have a data-state-wired marker (no wiring done)
    expect(div.hasAttribute('data-state-wired')).toBe(false)
    expect(div.textContent).toBe('plain')
  })

  it('handles removal-only mutations without error', async () => {
    installHmrRewire(true)

    const s = Object.assign(signal('initial'), { __id: 'home.msg' } as const)
    register({ msg: s })

    const span = document.createElement('span')
    span.setAttribute('data-state-text', 'home.msg')
    document.body.appendChild(span)
    await flushObserver()
    expect(span.textContent).toBe('initial')

    // Remove everything — addedNodes will be empty in the mutation
    document.body.innerHTML = ''
    await flushObserver()

    // No crash, body is empty
    expect(document.body.children.length).toBe(0)
  })
})
