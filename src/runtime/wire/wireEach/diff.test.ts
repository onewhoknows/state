// @vitest-environment jsdom
// src/runtime/wire/wireEach/diff.test.ts

import { describe, it, expect, vi, beforeEach } from 'vitest'

vi.mock('./reconcileEachItems/reconcileEachItems.ts', () => ({ reconcileEachItems: vi.fn() }))
vi.mock('./reorderEachItems.ts', () => ({ reorderEachItems: vi.fn() }))

import { reorderEachItems } from './reorderEachItems.ts'
import { diff } from './diff.ts'
import { register, clearRegistry } from '../../registry.ts'
import { signal } from '../../../fe/signal.ts'
import { computed } from '../../../fe/computed.ts'
import { eventListener } from '../../../fe/eventListener.ts'
import type { EachState } from '../../eachState.ts'
import { reconcileEachItems } from './reconcileEachItems/reconcileEachItems.ts'

beforeEach(() => {
  clearRegistry()
  vi.clearAllMocks()
  vi.mocked(reconcileEachItems).mockReturnValue({ orderChanged: false })
})

function freshState(listId = 'test.list'): EachState {
  return {
    listId,
    keyField: 'id',
    template: null,
    feEachItems: new Map(),
    bindings: new Map(),
    lastItems: new Map(),
    itemsByKey: new Map(),
  }
}

// ─── early returns ───────────────────────────────────────────────────

describe('diff — early returns', () => {
  it('returns early when the list signal is not registered', () => {
    const wrapper = document.createElement('div')
    const state = freshState()
    diff(wrapper, state)

    expect(reconcileEachItems).not.toHaveBeenCalled()
    expect(reorderEachItems).not.toHaveBeenCalled()
  })

  it('returns early when the source is an action (wrong kind)', () => {
    const fn = Object.assign(eventListener(() => { }), { __id: 'test.list' })
    register({ list: fn as any })

    const wrapper = document.createElement('div')
    const state = freshState()
    diff(wrapper, state)

    expect(reconcileEachItems).not.toHaveBeenCalled()
    expect(reorderEachItems).not.toHaveBeenCalled()
  })

  it('returns early when the source is a computed (wrong kind)', () => {
    const c = Object.assign(computed(() => []), { __id: 'test.list' })
    register({ list: c as any })

    const wrapper = document.createElement('div')
    const state = freshState()
    diff(wrapper, state)

    expect(reconcileEachItems).not.toHaveBeenCalled()
    expect(reorderEachItems).not.toHaveBeenCalled()
  })
})

// ─── orchestration ───────────────────────────────────────────────────

describe('diff — orchestration', () => {
  beforeEach(() => {
    vi.mocked(reconcileEachItems).mockReturnValue({ orderChanged: true })
  })

  it('calls reconcileEachItems then reorderEachItems', () => {
    const list = signal([{ id: 'a' }])
    Object.assign(list, { __id: 'test.list' })
    register({ list })

    const wrapper = document.createElement('div')
    const state = freshState()
    diff(wrapper, state)

    expect(reconcileEachItems).toHaveBeenCalledTimes(1)
    expect(reorderEachItems).toHaveBeenCalledTimes(1)

    const reconcileOrder = vi.mocked(reconcileEachItems).mock.invocationCallOrder[0]!
    const reorderOrder = vi.mocked(reorderEachItems).mock.invocationCallOrder[0]!
    expect(reconcileOrder).toBeLessThan(reorderOrder)
  })

  it('passes the current list items to each sub-module', () => {
    const items = [{ id: 'a' }, { id: 'b' }]
    const list = signal(items)
    Object.assign(list, { __id: 'test.list' })
    register({ list })

    const wrapper = document.createElement('div')
    const state = freshState()
    diff(wrapper, state)

    expect(reconcileEachItems).toHaveBeenCalledWith(wrapper, state, items)
    expect(reorderEachItems).toHaveBeenCalledWith(wrapper, state, items)
  })

  it('passes empty array for an empty list', () => {
    const list = signal([])
    Object.assign(list, { __id: 'test.list' })
    register({ list })

    const wrapper = document.createElement('div')
    const state = freshState()
    diff(wrapper, state)

    expect(reconcileEachItems).toHaveBeenCalledWith(wrapper, state, [])
    expect(reorderEachItems).toHaveBeenCalledWith(wrapper, state, [])
  })

  it('uses the state keyField from the state passed in', () => {
    // The list items have a `code` field, state.keyField = 'code'
    const items = [{ code: 'x' }, { code: 'y' }]
    const list = signal(items)
    Object.assign(list, { __id: 'custom.list' })
    register({ list })

    const wrapper = document.createElement('div')
    const state = freshState('custom.list')
    state.keyField = 'code'
    diff(wrapper, state)

    expect(reconcileEachItems).toHaveBeenCalledWith(wrapper, state, items)
    expect(reorderEachItems).toHaveBeenCalledWith(wrapper, state, items)
  })
})

// ─── look-up handling ────────────────────────────────────────────────

describe('diff — lookup semantics', () => {
  it('calls lookup with the current state.listId (fresh, not cached)', () => {
    const list = signal([{ id: 'a' }])
    Object.assign(list, { __id: 'test.list' })
    register({ list })

    const wrapper = document.createElement('div')
    const state = freshState()

    diff(wrapper, state)

    // verify via side effect: the mocked reconcile got the list contents
    expect(reconcileEachItems).toHaveBeenCalledWith(wrapper, state, [{ id: 'a' }])
  })

  it('uses the list value at diff time (HMR-safe — lookup resolves fresh)', () => {
    const list = signal([{ id: 'a' }])
    Object.assign(list, { __id: 'test.list' })
    register({ list })

    const wrapper = document.createElement('div')
    const state = freshState()

    // Diff once — sees initial items
    diff(wrapper, state)
    expect(reconcileEachItems).toHaveBeenLastCalledWith(wrapper, state, [{ id: 'a' }])

    // Update the list
    list.set([{ id: 'a' }, { id: 'b' }])

    // Diff again — sees updated items
    diff(wrapper, state)
    expect(reconcileEachItems).toHaveBeenLastCalledWith(wrapper, state, [{ id: 'a' }, { id: 'b' }])
  })

  it('re-looks-up the signal on every diff (HMR — registry entry may have changed)', () => {
    const list1 = signal([{ id: 'a' }])
    Object.assign(list1, { __id: 'test.list' })
    register({ list: list1 })

    const wrapper = document.createElement('div')
    const state = freshState()

    diff(wrapper, state)
    expect(reconcileEachItems).toHaveBeenLastCalledWith(wrapper, state, [{ id: 'a' }])

    // Simulate HMR replacing the signal
    const list2 = signal([{ id: 'b' }])
    Object.assign(list2, { __id: 'test.list' })
    register({ list: list2 })

    diff(wrapper, state)
    expect(reconcileEachItems).toHaveBeenLastCalledWith(wrapper, state, [{ id: 'b' }])
  })
})

describe('diff — orderChanged gating', () => {
  it('skips reorderEachItems when reconcile returns orderChanged: false', () => {
    vi.mocked(reconcileEachItems).mockReturnValue({ orderChanged: false })

    const list = signal([{ id: 'a' }])
    Object.assign(list, { __id: 'test.list' })
    register({ list })

    diff(document.createElement('div'), freshState())

    expect(reconcileEachItems).toHaveBeenCalledTimes(1)
    expect(reorderEachItems).not.toHaveBeenCalled()
  })

  it('calls reorderEachItems when reconcile returns orderChanged: true', () => {
    vi.mocked(reconcileEachItems).mockReturnValue({ orderChanged: true })

    const list = signal([{ id: 'a' }])
    Object.assign(list, { __id: 'test.list' })
    register({ list })

    diff(document.createElement('div'), freshState())

    expect(reconcileEachItems).toHaveBeenCalledTimes(1)
    expect(reorderEachItems).toHaveBeenCalledTimes(1)
  })
})
