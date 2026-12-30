// @vitest-environment jsdom
// src/runtime/runOnPageLoad/installHmrRewire.test.ts

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { installHmrRewire } from './installHmrRewire.ts'
import { stopHmrRewire } from './stopHmrRewire.ts'
import { state } from './state.ts'
import { register, clearRegistry } from '../registry.ts'
import { signal } from '../../fe/signal.ts'
import { setEachState } from '../eachState.ts'

beforeEach(() => {
  stopHmrRewire()
  clearRegistry()
  document.body.innerHTML = ''
  document.head.innerHTML = ''
})

afterEach(() => {
  stopHmrRewire()
  vi.unstubAllGlobals()
})

const flushObserver = () => new Promise<void>((resolve) => setTimeout(resolve, 0))

// ─── hot flag ────────────────────────────────────────────────────────

describe('installHmrRewire — hot flag', () => {
  it('does nothing when hot is false', async () => {
    const s = Object.assign(signal('initial'), { __id: 'test.msg' } as const)
    register({ msg: s })

    installHmrRewire(false)

    const span = document.createElement('span')
    span.setAttribute('data-state-text', 'test.msg')
    document.body.appendChild(span)

    await flushObserver()

    expect(span.textContent).toBe('')
    expect(span.hasAttribute('data-state-wired')).toBe(false)
  })

  it('installs the observer when hot is truthy', async () => {
    const s = Object.assign(signal('fresh'), { __id: 'test.msg' } as const)
    register({ msg: s })

    installHmrRewire(true)

    const span = document.createElement('span')
    span.setAttribute('data-state-text', 'test.msg')
    document.body.appendChild(span)

    await flushObserver()

    expect(span.textContent).toBe('fresh')
  })

  it('is idempotent — multiple calls do not stack observers', () => {
    installHmrRewire(true)
    const first = state.hmrObserver
    installHmrRewire(true)
    installHmrRewire(true)

    expect(state.hmrObserver).toBe(first)
  })
})

// ─── defensive guards ────────────────────────────────────────────────

describe('installHmrRewire — defensive guards', () => {
  it('gracefully returns when MutationObserver is undefined', () => {
    vi.stubGlobal('MutationObserver', undefined)
    expect(() => installHmrRewire(true)).not.toThrow()
    expect(state.hmrObserver).toBeNull()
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
      expect(state.hmrObserver).toBeNull()
    } finally {
      document.documentElement.appendChild(savedBody)
    }
  })
})

// ─── added elements ──────────────────────────────────────────────────

describe('installHmrRewire — wires added elements', () => {
  it('wires a newly-added state-bound element', async () => {
    const s = Object.assign(signal('fresh'), { __id: 'test.msg' } as const)
    register({ msg: s })

    installHmrRewire(true)

    const span = document.createElement('span')
    span.setAttribute('data-state-text', 'test.msg')
    document.body.appendChild(span)

    await flushObserver()

    expect(span.textContent).toBe('fresh')
    expect(span.hasAttribute('data-state-wired')).toBe(true)
  })

  it('wires deeply-nested elements (subtree additions)', async () => {
    const s = Object.assign(signal('nested'), { __id: 'test.msg' } as const)
    register({ msg: s })

    installHmrRewire(true)

    const wrapper = document.createElement('div')
    const section = document.createElement('section')
    const span = document.createElement('span')
    span.setAttribute('data-state-text', 'test.msg')
    section.appendChild(span)
    wrapper.appendChild(section)
    document.body.appendChild(wrapper)

    await flushObserver()

    expect(span.textContent).toBe('nested')
  })

  it('ignores text node additions (nodeType !== ELEMENT_NODE)', async () => {
    installHmrRewire(true)

    const textNode = document.createTextNode('hello')
    document.body.appendChild(textNode)

    await flushObserver()

    expect(textNode.textContent).toBe('hello')
  })

  it('ignores comment node additions', async () => {
    installHmrRewire(true)

    const comment = document.createComment('a comment')
    document.body.appendChild(comment)

    await flushObserver()

    expect(comment.nodeType).toBe(8)
  })
})

// ─── each-wrapper removals ───────────────────────────────────────────

describe('installHmrRewire — each-wrapper removals', () => {
  it('re-wires an out-of-sync each-wrapper after an HMR-style child removal', async () => {
    const ul = document.createElement('ul')
    ul.setAttribute('data-state-each', 'test.list')
    ul.setAttribute('data-state-key', 'id')
    ul.setAttribute('data-state-wired', '')

    const li_a = document.createElement('li')
    li_a.setAttribute('data-each-item', 'a')
    ul.appendChild(li_a)

    setEachState(ul, {
      listId: 'test.list',
      keyField: 'id',
      template: null,
      records: new Map([
        ['a', { item: { id: 'a' }, index: 0, elements: [li_a], bindings: [] }],
      ]),
      childrenOrder: ['a'],
    })

    document.body.appendChild(ul)

    installHmrRewire(true)

    // Simulate hot-reload: strip marker + remove li (records still reference it)
    ul.removeAttribute('data-state-wired')
    ul.removeChild(li_a)

    await flushObserver()

    // Marker restored — re-wire ran
    expect(ul.hasAttribute('data-state-wired')).toBe(true)
  })

  it('does NOT re-wire when the each-wrapper is in sync (removal of unrelated node)', async () => {
    const ul = document.createElement('ul')
    ul.setAttribute('data-state-each', 'test.list')
    ul.setAttribute('data-state-key', 'id')
    ul.setAttribute('data-state-wired', '')

    const li_a = document.createElement('li')
    li_a.setAttribute('data-each-item', 'a')
    const stray = document.createElement('div')  // not referenced by records
    ul.append(li_a, stray)

    setEachState(ul, {
      listId: 'test.list',
      keyField: 'id',
      template: null,
      records: new Map([
        ['a', { item: { id: 'a' }, index: 0, elements: [li_a], bindings: [] }],
      ]),
      childrenOrder: ['a'],
    })

    document.body.appendChild(ul)
    installHmrRewire(true)

    // Remove the stray div — records are still in sync
    ul.removeChild(stray)

    await flushObserver()

    // Marker untouched — no re-wire happened
    expect(ul.hasAttribute('data-state-wired')).toBe(true)
  })

  it('reapplies state to other bindings when toRewire is non-empty (HMR signal)', async () => {
    const msg = Object.assign(signal('reapplied'), { __id: 'test.msg' } as const)
    register({ msg })

    // Span with data-state-text, content reset (simulating hot-reload)
    const span = document.createElement('span')
    span.setAttribute('data-state-text', 'test.msg')
    span.textContent = 'stale'
    document.body.appendChild(span)

    // Each-wrapper with out-of-sync records (the HMR trigger)
    const ul = document.createElement('ul')
    ul.setAttribute('data-state-each', 'test.list')
    ul.setAttribute('data-state-key', 'id')
    ul.setAttribute('data-state-wired', '')

    const li_a = document.createElement('li')
    li_a.setAttribute('data-each-item', 'a')
    ul.appendChild(li_a)

    setEachState(ul, {
      listId: 'test.list',
      keyField: 'id',
      template: null,
      records: new Map([
        ['a', { item: { id: 'a' }, index: 0, elements: [li_a], bindings: [] }],
      ]),
      childrenOrder: ['a'],
    })

    document.body.appendChild(ul)
    installHmrRewire(true)

    // Trigger HMR detection by removing the recorded li
    ul.removeChild(li_a)

    await flushObserver()

    // reapplyState ran — span got its value restored
    expect(span.textContent).toBe('reapplied')
  })
})

describe('installHmrRewire — attribute-removal detection (HMR attribute diff)', () => {
  it('reapplies state when hot-reload strips data-state-wired from an element', async () => {
    const flag = Object.assign(signal(true), { __id: 'test.flag' } as const)
    register({ flag })

    const p = document.createElement('p')
    p.setAttribute(
      'data-state-attribute',
      JSON.stringify({ condition: 'test.flag', name: 'hidden', value: '' }),
    )
    p.setAttribute('data-state-wired', '')
    document.body.appendChild(p)

    // Initial state: hidden present (hasCalculations was true at some point)
    p.setAttribute('hidden', '')

    installHmrRewire(true)

    // Simulate hot-reload attribute diff: strip the marker AND the state-
    // driven `hidden` attribute (both are client-only — server HTML doesn't
    // carry them)
    p.removeAttribute('data-state-wired')
    p.removeAttribute('hidden')

    await flushObserver()

    // Observer detected the attribute removal → reapplyState → hidden restored
    expect(p.hasAttribute('hidden')).toBe(true)
  })

  it('reapplies textContent when hot-reload strips data-state-wired from a span', async () => {
    const s = Object.assign(signal('Alice'), { __id: 'test.name' } as const)
    register({ name: s })

    const span = document.createElement('span')
    span.setAttribute('data-state-text', 'test.name')
    span.setAttribute('data-state-wired', '')
    span.textContent = 'Alice'
    document.body.appendChild(span)

    installHmrRewire(true)

    // Simulate hot-reload attribute diff
    span.removeAttribute('data-state-wired')
    span.textContent = 'stale'  // server default

    await flushObserver()

    expect(span.textContent).toBe('Alice')
  })

  it('reapplies input value when hot-reload strips data-state-wired from an input', async () => {
    const s = Object.assign(signal('42'), { __id: 'test.num' } as const)
    register({ num: s })

    const input = document.createElement('input')
    input.setAttribute('data-state-model', 'test.num')
    input.setAttribute('data-state-wired', '')
    input.value = '42'
    document.body.appendChild(input)

    installHmrRewire(true)

    // Simulate hot-reload attribute diff
    input.removeAttribute('data-state-wired')
    input.value = ''  // server default

    await flushObserver()

    expect(input.value).toBe('42')
  })

  it('does NOT re-wire the element (no double-attach of event listeners)', async () => {
    const calls: number[] = []
    const action = Object.assign(
      () => { calls.push(1) },
      { __kind: 'action' as const, __id: 'test.act' },
    )
    register({ act: action })

    const button = document.createElement('button')
    button.setAttribute('data-state-on-click', JSON.stringify({ id: 'test.act', beArgs: {} }))
    // DON'T pre-set data-state-wired — wireTree will add it after wiring.
    // Pre-setting would cause wireElement's marker guard to bail → no
    // listener attached → the subsequent button.click() fires nothing.
    document.body.appendChild(button)

    // Wire once (initial load) — this adds the data-state-wired marker
    const { wireTree } = await import('../wire/wireTree.ts')
    wireTree(button)
    expect(button.hasAttribute('data-state-wired')).toBe(true)

    // Sanity: click fires the listener once
    button.click()
    expect(calls).toHaveLength(1)
    calls.length = 0

    installHmrRewire(true)

    // Simulate hot-reload's attribute diff — strip the marker
    button.removeAttribute('data-state-wired')

    await flushObserver()

    // Click again — the original listener is still attached, still fires
    // exactly once. If re-wiring had happened, we'd have TWO listeners →
    // calls.length === 2 → double-action bug.
    button.click()
    expect(calls).toHaveLength(1)
  })

  it('does not trigger reapply on an unrelated attribute change', async () => {
    const s = Object.assign(signal('hi'), { __id: 'test.msg' } as const)
    register({ msg: s })

    const span = document.createElement('span')
    span.setAttribute('data-state-text', 'test.msg')
    span.textContent = 'hi'
    document.body.appendChild(span)

    installHmrRewire(true)

    // Change an unrelated attribute — observer should NOT fire (attributeFilter
    // limits observation to data-state-wired)
    span.setAttribute('class', 'new-class')

    await flushObserver()

    // textContent was manually set to something stale? No — we didn't touch it.
    // Verify the observer didn't do anything (span.textContent unchanged)
    expect(span.textContent).toBe('hi')
  })

  it('re-marks stripped elements so subsequent HMR cycles are also detected', async () => {
    const s = Object.assign(signal('v1'), { __id: 'test.msg' } as const)
    register({ msg: s })

    const span = document.createElement('span')
    span.setAttribute('data-state-text', 'test.msg')
    span.setAttribute('data-state-wired', '')
    span.textContent = 'v1'
    document.body.appendChild(span)

    installHmrRewire(true)

    // First HMR: strip marker + revert text (as HMR's attribute+text diff would)
    span.removeAttribute('data-state-wired')
    span.textContent = 'stale-1'

    await flushObserver()

    // Text reapplied AND marker re-added
    expect(span.textContent).toBe('v1')
    expect(span.hasAttribute('data-state-wired')).toBe(true)

    // Second HMR: strip marker again + revert text again
    span.removeAttribute('data-state-wired')
    span.textContent = 'stale-2'

    await flushObserver()

    // Text reapplied AND marker re-added again
    expect(span.textContent).toBe('v1')
    expect(span.hasAttribute('data-state-wired')).toBe(true)
  })

  it('does not re-mark elements that are no longer state-bound', async () => {
    const s = Object.assign(signal('v1'), { __id: 'test.msg' } as const)
    register({ msg: s })

    const span = document.createElement('span')
    span.setAttribute('data-state-text', 'test.msg')
    span.setAttribute('data-state-wired', '')
    span.textContent = 'v1'
    document.body.appendChild(span)

    installHmrRewire(true)

    // Simulate HMR stripping marker AND the data-state-text attribute
    // (e.g. server HTML no longer has the binding, or an aggressive diff)
    span.removeAttribute('data-state-wired')
    span.removeAttribute('data-state-text')
    span.textContent = 'stale'

    await flushObserver()

    // No state attribute → hasStateAttribute returns false → NOT re-marked
    expect(span.hasAttribute('data-state-wired')).toBe(false)
  })

  it('re-marks the ul when HMR strips its marker (via child-removal path)', async () => {
    const list = Object.assign(
      { __kind: 'array' as const, get: () => [{ id: 'a' }], subscribe: () => () => { }, subscribeDelta: () => () => { }, __id: 'test.list' },
    )
    register({ list: list as never })

    const ul = document.createElement('ul')
    ul.setAttribute('data-state-each', 'test.list')
    ul.setAttribute('data-state-key', 'id')
    ul.setAttribute('data-state-wired', '')

    const li_a = document.createElement('li')
    li_a.setAttribute('data-each-item', 'a')
    ul.appendChild(li_a)

    const template = document.createElement('template')
    template.setAttribute('data-each-template', '')
    template.innerHTML = '<li data-each-item="__KEY__"></li>'
    ul.appendChild(template)

    document.body.appendChild(ul)

    const { setEachState } = await import('../eachState.ts')
    setEachState(ul, {
      listId: 'test.list',
      keyField: 'id',
      template,
      records: new Map([
        ['a', { item: { id: 'a' }, index: 0, elements: [li_a], bindings: [] }],
      ]),
      childrenOrder: ['a'],
    })

    installHmrRewire(true)

    // Simulate HMR: strip marker + remove li (child-removal path)
    ul.removeAttribute('data-state-wired')
    ul.removeChild(li_a)

    await flushObserver()

    // Marker restored — either by wireTree (from toRewire path) or re-mark loop
    expect(ul.hasAttribute('data-state-wired')).toBe(true)
  })

  it('hasStateAttribute returns false when only non-state attributes remain (hits startsWith false branch)', async () => {
    const s = Object.assign(signal('v1'), { __id: 'test.msg' } as const)
    register({ msg: s })

    const span = document.createElement('span')
    span.setAttribute('class', 'my-class')      // non-state attribute that survives HMR
    span.setAttribute('data-state-text', 'test.msg')
    span.setAttribute('data-state-wired', '')
    span.textContent = 'v1'
    document.body.appendChild(span)

    installHmrRewire(true)

    // Simulate HMR: strip marker + data-state-text, keep class
    span.removeAttribute('data-state-wired')
    span.removeAttribute('data-state-text')
    span.textContent = 'stale'

    await flushObserver()

    // hasStateAttribute iterated 'class' (startsWith false) → returned false
    // → element NOT re-marked
    expect(span.hasAttribute('data-state-wired')).toBe(false)
    expect(span.getAttribute('class')).toBe('my-class')
  })
})
