// @vitest-environment jsdom
// src/runtime/wire/wireEach/diff.test.ts

import { describe, it, expect, vi, beforeEach } from 'vitest'

vi.mock('./removeEachItems.ts', () => ({ removeEachItems: vi.fn() }))
vi.mock('./addEachItems.ts', () => ({ addEachItems: vi.fn() }))
vi.mock('./updateEachItems.ts', () => ({ updateEachItems: vi.fn() }))
vi.mock('./reorderEachItems.ts', () => ({ reorderEachItems: vi.fn() }))

import { removeEachItems } from './removeEachItems.ts'
import { addEachItems } from './addEachItems.ts'
import { updateEachItems } from './updateEachItems.ts'
import { reorderEachItems } from './reorderEachItems.ts'
import { diff } from './diff.ts'
import { register, clearRegistry } from '../../registry.ts'
import { signal } from '../../../fe/signal.ts'
import { computed } from '../../../fe/computed.ts'
import { eventListener } from '../../../fe/eventListener.ts'
import type { EachState } from '../../eachState.ts'

beforeEach(() => {
  clearRegistry()
  vi.clearAllMocks()
})

function freshState(): EachState {
  return {
    listId: 'test.list',
    keyField: 'id',
    template: null,
    feEachItems: new Map(),
    bindings: new Map(),
    lastItems: new Map(),
  }
}

describe('diff — early returns', () => {
  it('returns early when list signal is not registered', () => {
    const wrapper = document.createElement('div')
    const state = freshState()
    diff(wrapper, state)

    expect(removeEachItems).not.toHaveBeenCalled()
    expect(addEachItems).not.toHaveBeenCalled()
    expect(updateEachItems).not.toHaveBeenCalled()
    expect(reorderEachItems).not.toHaveBeenCalled()
  })

  it('returns early when list signal is an action (wrong kind)', () => {
    const fn = Object.assign(eventListener(() => { }), { __id: 'test.list' })
    register({ list: fn as any })

    const wrapper = document.createElement('div')
    const state = freshState()
    diff(wrapper, state)

    expect(removeEachItems).not.toHaveBeenCalled()
  })

  it('returns early when list signal is a computed (wrong kind)', () => {
    const c = Object.assign(computed(() => []), { __id: 'test.list' })
    register({ list: c as any })

    const wrapper = document.createElement('div')
    const state = freshState()
    diff(wrapper, state)

    expect(removeEachItems).not.toHaveBeenCalled()
  })
})

describe('diff — orchestration', () => {
  it('calls removeEachItems, addEachItems, updateEachItems, reorderEachItems in order', () => {
    const list = signal([{ id: 'a' }])
    Object.assign(list, { __id: 'test.list' })
    register({ list })

    const wrapper = document.createElement('div')
    const state = freshState()
    diff(wrapper, state)

    expect(removeEachItems).toHaveBeenCalledTimes(1)
    expect(addEachItems).toHaveBeenCalledTimes(1)
    expect(updateEachItems).toHaveBeenCalledTimes(1)
    expect(reorderEachItems).toHaveBeenCalledTimes(1)

    const removeOrder = vi.mocked(removeEachItems).mock.invocationCallOrder[0]!
    const addOrder = vi.mocked(addEachItems).mock.invocationCallOrder[0]!
    const updateOrder = vi.mocked(updateEachItems).mock.invocationCallOrder[0]!
    const reorderOrder = vi.mocked(reorderEachItems).mock.invocationCallOrder[0]!
    expect(removeOrder).toBeLessThan(addOrder)
    expect(addOrder).toBeLessThan(updateOrder)
    expect(updateOrder).toBeLessThan(reorderOrder)
  })

  it('passes the current list to each sub-module with correct args', () => {
    const items = [{ id: 'a' }, { id: 'b' }]
    const list = signal(items)
    Object.assign(list, { __id: 'test.list' })
    register({ list })

    const wrapper = document.createElement('div')
    const state = freshState()
    diff(wrapper, state)

    expect(removeEachItems).toHaveBeenCalledWith(state, items)
    expect(addEachItems).toHaveBeenCalledWith(wrapper, state, items)
    expect(updateEachItems).toHaveBeenCalledWith(state, items)
    expect(reorderEachItems).toHaveBeenCalledWith(wrapper, state, items)
  })
})
