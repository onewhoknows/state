// @vitest-environment jsdom
/** @jsxImportSource hono/jsx/dom */
// src/testing/renderToDom.test.tsx
//
// Tests `renderToDom` (which delegates to hono/jsx/dom's `render`) using
// real JSX — synthetic `{ tag, props, children }` objects don't carry the
// full JSXNode shape that `render` expects.
//
// Also tests `flush` (async scheduler barrier).

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { renderToDom } from './renderToDom.ts'
import { flush } from './flush.ts'
import { resetTestState } from './resetTestState.ts'
import { register } from '../runtime/registry.ts'
import { getEachState } from '../runtime/eachState.ts'
import { signal } from '../fe/signal.ts'
import { computed } from '../fe/computed.ts'
import { changeListener } from '../fe/changeListener.ts'
import { hasPendingComputeds } from '../fe/scheduler/hasPendingComputeds.ts'

beforeEach(() => {
  resetTestState()
  document.body.innerHTML = ''
})

// ─── flush ───────────────────────────────────────────────────────────

describe('flush — scheduler idle', () => {
  it('resolves immediately when the scheduler is idle', async () => {
    expect(hasPendingComputeds()).toBe(false)
    await expect(flush()).resolves.toBeUndefined()
  })

  it('awaits microtasks even when idle (ordering check)', async () => {
    const order: string[] = []
    const p = flush().then(() => order.push('flush'))
    order.push('sync')
    await p
    expect(order).toEqual(['sync', 'flush'])
  })
})

describe('flush — after computed recompute', () => {
  it('resolves after a computed is scheduled and flushed', async () => {
    const src = signal(0)
    const double = computed(() => src.get() * 2)
    expect(double.get()).toBe(0)

    src.set(5)
    await flush()

    expect(double.get()).toBe(10)
    expect(hasPendingComputeds()).toBe(false)
  })

  it('makes DOM updates visible after flush', async () => {
    const el = document.createElement('span')
    el.textContent = ''
    document.body.appendChild(el)

    const src = signal('initial')
    src.subscribe((v) => { el.textContent = String(v) })

    src.set('updated')
    await flush()

    expect(el.textContent).toBe('updated')
  })
})

describe('flush — multiple callers', () => {
  it('concurrent flushes all resolve', async () => {
    const src = signal(0)
    computed(() => src.get() * 2).get()

    src.set(1)
    const p1 = flush()
    const p2 = flush()
    const p3 = flush()

    await Promise.all([p1, p2, p3])
  })
})

// ─── renderToDom — basic rendering ───────────────────────────────────

describe('renderToDom — basic rendering', () => {
  it('returns { root, cleanup }', () => {
    const result = renderToDom(<div>hello</div>)
    expect(result.root).toBeInstanceOf(Element)
    expect(typeof result.cleanup).toBe('function')
  })

  it('appends root to document.body', () => {
    const { root } = renderToDom(<div>hello</div>)
    expect(document.body.contains(root)).toBe(true)
  })

  it('renders text content into the root', () => {
    const { root } = renderToDom(<div>hello world</div>)
    expect(root.textContent).toContain('hello world')
  })

  it('renders nested elements', () => {
    const { root } = renderToDom(
      <div>
        <button>Save</button>
      </div>,
    )
    expect(root.querySelector('button')).not.toBeNull()
    expect(root.querySelector('button')!.textContent).toBe('Save')
  })
})

// ─── renderToDom — wireTree integration ──────────────────────────────

describe('renderToDom — wireTree integration', () => {
  it('wires a signal to an element textContent', () => {
    const sum = Object.assign(signal('0'), { __id: 'calc.sum' })
    register({ sum })

    const { root } = renderToDom(<span data-state-text="calc.sum" />)

    expect(root.textContent).toBe('0')
    sum.set('42')
    expect(root.textContent).toBe('42')
  })

  it('wires an input via data-state-model', () => {
    const num1 = Object.assign(signal('initial'), { __id: 'calc.num1' })
    register({ num1 })

    const { root } = renderToDom(<input data-state-model="calc.num1" />)

    const input = root.querySelector('input') as HTMLInputElement
    expect(input.value).toBe('initial')
    num1.set('updated')
    expect(input.value).toBe('updated')
  })

  it('wires elements with state attributes but leaves non-state elements unwired', () => {
    const sum = Object.assign(signal('0'), { __id: 'calc.sum' })
    register({ sum })

    const { root } = renderToDom(
      <div>
        <span data-state-text="calc.sum" />
      </div>,
    )

    // Outer div has no state attributes — wireElement skips it
    expect(root.hasAttribute('data-state-wired')).toBe(false)
    // Inner span has data-state-text — wireElement runs, adds the marker
    expect(root.querySelector('span')!.hasAttribute('data-state-wired')).toBe(true)
  })
})

// ─── renderToDom — cleanup ───────────────────────────────────────────

describe('renderToDom — cleanup', () => {
  it('removes root from document.body', () => {
    const { root, cleanup } = renderToDom(<div>hi</div>)
    expect(document.body.contains(root)).toBe(true)

    cleanup()

    expect(document.body.contains(root)).toBe(false)
  })

  it('is safe to call cleanup multiple times', () => {
    const { cleanup } = renderToDom(<div />)
    expect(() => {
      cleanup()
      cleanup()
    }).not.toThrow()
  })

  it('calls each-wrapper cleanup during teardown', () => {
    const list = Object.assign(signal([{ id: 'a' }]), { __id: 'calc.list' })
    register({ list })

    const { root, cleanup } = renderToDom(
      <ul data-state-each="calc.list" data-state-key="id">
        <li data-each-item="a">first</li>
      </ul>,
    )

    const wrapper = root.querySelector('[data-state-each]')!
    const state = getEachState(wrapper)!
    const origCleanup = state.cleanup!
    const spy = vi.fn(origCleanup)
    state.cleanup = spy

    cleanup()

    expect(spy).toHaveBeenCalledTimes(1)
  })

  it('unsubscribes changeListeners during teardown', () => {
    const sum = Object.assign(signal(0), { __id: 'calc.sum' })
    const titleFn = vi.fn(({ doc }: { doc: Document }) => {
      doc.title = String(sum.get())
    })
    const title = changeListener(titleFn)
    Object.assign(title, { __id: 'calc.title' })
    register({ sum, title })

    const { cleanup } = renderToDom(
      <div data-state-on-change={JSON.stringify({ id: 'calc.title' })} />,
    )

    expect(titleFn).toHaveBeenCalledTimes(1)  // wired on mount

    cleanup()

    // After cleanup, further signal changes should not fire the listener
    sum.set(42)
    expect(titleFn).toHaveBeenCalledTimes(1)
  })

  it('cleanup handles data-state-on-change element without stored unsubs', () => {
    // No register() call → wireOnChange early-returns on `lookup(id) === undefined`
    // → __changeListenerUnsubs is undefined → Array.isArray(undefined) is false
    const { cleanup } = renderToDom(
      <div data-state-on-change={JSON.stringify({ id: 'calc.unregistered' })} />,
    )

    expect(() => cleanup()).not.toThrow()
  })
})

// ─── renderToDom — full integration ──────────────────────────────────

describe('renderToDom — full integration', () => {
  it('renders and wires a form + input + submit button', () => {
    const num1 = Object.assign(signal('5'), { __id: 'calc.num1' })
    register({ num1 })

    const { root, cleanup } = renderToDom(
      <form>
        <input data-state-model="calc.num1" />
        <button>Save</button>
      </form>,
    )

    const input = root.querySelector('input') as HTMLInputElement
    expect(input.value).toBe('5')

    num1.set('10')
    expect(input.value).toBe('10')

    cleanup()
    expect(document.body.contains(root)).toBe(false)
  })

  it('does not wire elements outside the returned root', () => {
    const other = document.createElement('div')
    other.setAttribute('data-state-text', 'nonexistent')
    document.body.appendChild(other)

    const { cleanup } = renderToDom(<div />)
    cleanup()

    expect(other.hasAttribute('data-state-wired')).toBe(false)
  })
})
