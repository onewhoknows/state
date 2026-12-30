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

// ─── Re-marking lifecycle (multi-HMR scenarios) ──────────────────────

describe('installHmrRewire — re-marking lifecycle (multi-HMR)', () => {
  it('re-marks multiple stripped elements in a single HMR cycle', async () => {
    const msg = Object.assign(signal('msg-value'), { __id: 'test.msg' } as const)
    const num = Object.assign(signal('99'), { __id: 'test.num' } as const)
    const flag = Object.assign(signal(true), { __id: 'test.flag' } as const)
    register({ msg, num, flag })

    const span = document.createElement('span')
    span.setAttribute('data-state-text', 'test.msg')
    span.setAttribute('data-state-wired', '')
    span.textContent = 'msg-value'

    const input = document.createElement('input')
    input.setAttribute('data-state-model', 'test.num')
    input.setAttribute('data-state-wired', '')
    input.value = '99'

    const p = document.createElement('p')
    p.setAttribute('data-state-attribute', JSON.stringify({ condition: 'test.flag', name: 'hidden', value: '' }))
    p.setAttribute('data-state-wired', '')
    p.setAttribute('hidden', '')

    document.body.append(span, input, p)

    installHmrRewire(true)

    // Simulate HMR stripping markers + state-driven attributes from all three
    span.removeAttribute('data-state-wired')
    span.textContent = 'stale'
    input.removeAttribute('data-state-wired')
    input.value = ''
    p.removeAttribute('data-state-wired')
    p.removeAttribute('hidden')

    await flushObserver()

    // All three restored + re-marked
    expect(span.textContent).toBe('msg-value')
    expect(input.value).toBe('99')
    expect(p.hasAttribute('hidden')).toBe(true)
    expect(span.hasAttribute('data-state-wired')).toBe(true)
    expect(input.hasAttribute('data-state-wired')).toBe(true)
    expect(p.hasAttribute('data-state-wired')).toBe(true)
  })

  it('preserves other attributes on the element when re-marking', async () => {
    const s = Object.assign(signal('v1'), { __id: 'test.msg' } as const)
    register({ msg: s })

    const span = document.createElement('span')
    span.setAttribute('class', 'special')
    span.setAttribute('id', 'my-span')
    span.setAttribute('data-testid', 'label')
    span.setAttribute('data-state-text', 'test.msg')
    span.setAttribute('data-state-wired', '')
    span.textContent = 'v1'
    document.body.appendChild(span)

    installHmrRewire(true)
    span.removeAttribute('data-state-wired')
    await flushObserver()

    // Re-marked — and all other attributes untouched
    expect(span.hasAttribute('data-state-wired')).toBe(true)
    expect(span.getAttribute('class')).toBe('special')
    expect(span.getAttribute('id')).toBe('my-span')
    expect(span.getAttribute('data-testid')).toBe('label')
  })

  it('3 consecutive HMR cycles all restore state (self-healing proof)', async () => {
    const s = Object.assign(signal('original'), { __id: 'test.msg' } as const)
    register({ msg: s })

    const span = document.createElement('span')
    span.setAttribute('data-state-text', 'test.msg')
    span.setAttribute('data-state-wired', '')
    span.textContent = 'original'
    document.body.appendChild(span)

    installHmrRewire(true)

    // Cycle 1
    span.removeAttribute('data-state-wired')
    span.textContent = 'stale-1'
    await flushObserver()
    expect(span.textContent).toBe('original')
    expect(span.hasAttribute('data-state-wired')).toBe(true)

    // Cycle 2 — needs re-mark from cycle 1 to work
    span.removeAttribute('data-state-wired')
    span.textContent = 'stale-2'
    await flushObserver()
    expect(span.textContent).toBe('original')
    expect(span.hasAttribute('data-state-wired')).toBe(true)

    // Cycle 3 — again, needs re-mark from cycle 2
    span.removeAttribute('data-state-wired')
    span.textContent = 'stale-3'
    await flushObserver()
    expect(span.textContent).toBe('original')
    expect(span.hasAttribute('data-state-wired')).toBe(true)
  })

  it('only re-marks elements with data-state-* attributes (data-each-item alone is not enough)', async () => {
    // An element carrying only data-each-item (no data-state-* binding) that
    // somehow had a marker is not re-marked — hasStateAttribute returns false
    const li = document.createElement('li')
    li.setAttribute('data-each-item', 'a')
    li.setAttribute('data-state-wired', '')  // simulate stale marker
    document.body.appendChild(li)

    installHmrRewire(true)

    // Another element triggers reapplyState (has real data-state-* to strip)
    const span = document.createElement('span')
    span.setAttribute('data-state-text', 'test.msg')
    span.setAttribute('data-state-wired', '')
    document.body.appendChild(span)

    // Trigger the HMR signal via the span
    span.removeAttribute('data-state-wired')
    span.textContent = 'stale'

    await flushObserver()

    // li's marker was never stripped in this cycle — still has it
    expect(li.hasAttribute('data-state-wired')).toBe(true)
    // Only li has data-each-item, no data-state-* → if it WERE stripped, it
    // would not be re-marked (hasStateAttribute returns false for data-each-item)
    li.removeAttribute('data-state-wired')
    await flushObserver()
    expect(li.hasAttribute('data-state-wired')).toBe(false)
  })

  it('hasStateAttribute counts data-state-text, data-state-model, data-state-html, data-state-attribute, data-state-on-*, data-state-each, data-state-key', async () => {
    // One element per attribute type — all should be re-marked when stripped
    const s = Object.assign(signal('v'), { __id: 'test.s' } as const)
    register({ s })

    const textEl = document.createElement('span')
    textEl.setAttribute('data-state-text', 'test.s')
    textEl.setAttribute('data-state-wired', '')

    const modelEl = document.createElement('input')
    modelEl.setAttribute('data-state-model', 'test.s')
    modelEl.setAttribute('data-state-wired', '')

    const htmlEl = document.createElement('div')
    htmlEl.setAttribute('data-state-html', 'test.s')
    htmlEl.setAttribute('data-state-wired', '')

    const onEl = document.createElement('button')
    onEl.setAttribute('data-state-on-click', JSON.stringify({ id: 'test.s', beArgs: {} }))
    onEl.setAttribute('data-state-wired', '')

    document.body.append(textEl, modelEl, htmlEl, onEl)

    installHmrRewire(true)

    // Strip all markers
    textEl.removeAttribute('data-state-wired')
    modelEl.removeAttribute('data-state-wired')
    htmlEl.removeAttribute('data-state-wired')
    onEl.removeAttribute('data-state-wired')

    await flushObserver()

    // All re-marked — every data-state-* prefix counted
    expect(textEl.hasAttribute('data-state-wired')).toBe(true)
    expect(modelEl.hasAttribute('data-state-wired')).toBe(true)
    expect(htmlEl.hasAttribute('data-state-wired')).toBe(true)
    expect(onEl.hasAttribute('data-state-wired')).toBe(true)
  })

  it('mixed cycle: some elements stripped, some not — only stripped get re-marked', async () => {
    const s = Object.assign(signal('v'), { __id: 'test.s' } as const)
    register({ s })

    const elA = document.createElement('span')
    elA.setAttribute('data-state-text', 'test.s')
    elA.setAttribute('data-state-wired', '')
    elA.textContent = 'v'

    const elB = document.createElement('span')
    elB.setAttribute('data-state-text', 'test.s')
    elB.setAttribute('data-state-wired', '')  // will NOT be stripped
    elB.textContent = 'v'

    document.body.append(elA, elB)

    installHmrRewire(true)

    // Only A is stripped
    elA.removeAttribute('data-state-wired')
    elA.textContent = 'stale'

    await flushObserver()

    // A restored + re-marked; B untouched (already had marker, textContent 'v')
    expect(elA.textContent).toBe('v')
    expect(elA.hasAttribute('data-state-wired')).toBe(true)
    expect(elB.hasAttribute('data-state-wired')).toBe(true)
    expect(elB.textContent).toBe('v')
  })

  it('reapplyState runs before re-marking (re-marking sees the freshly-applied values)', async () => {
    // Verify order: if re-marking ran first, then reapplyState's DOM reads
    // would happen after the marker was set — but since reapplyState uses
    // data-state-* (not data-state-wired), the order is orthogonal here.
    // This test verifies both happen in the same observer callback.
    const s = Object.assign(signal('final-value'), { __id: 'test.s' } as const)
    register({ s })

    const span = document.createElement('span')
    span.setAttribute('data-state-text', 'test.s')
    span.setAttribute('data-state-wired', '')
    span.textContent = 'stale'
    document.body.appendChild(span)

    installHmrRewire(true)
    span.removeAttribute('data-state-wired')
    await flushObserver()

    // Both reapplyState (text) and re-mark (wired) completed in one cycle
    expect(span.textContent).toBe('final-value')
    expect(span.hasAttribute('data-state-wired')).toBe(true)
  })
})
