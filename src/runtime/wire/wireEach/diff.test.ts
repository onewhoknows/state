// @vitest-environment jsdom
// src/runtime/wire/wireEach/diff.test.ts

import { describe, it, expect, vi, beforeEach } from 'vitest'

vi.mock('./removeRows.ts', () => ({ removeRows: vi.fn() }))
vi.mock('./addRows.ts', () => ({ addRows: vi.fn() }))
vi.mock('./updateRows.ts', () => ({ updateRows: vi.fn() }))
vi.mock('./reorderRows.ts', () => ({ reorderRows: vi.fn() }))

import { removeRows } from './removeRows.ts'
import { addRows } from './addRows.ts'
import { updateRows } from './updateRows.ts'
import { reorderRows } from './reorderRows.ts'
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
    rows: new Map(),
    bindings: new Map(),
    lastItems: new Map(),
  }
}

describe('diff — early returns', () => {
  it('returns early when list signal is not registered', () => {
    const wrapper = document.createElement('div')
    const state = freshState()
    diff(wrapper, state)

    expect(removeRows).not.toHaveBeenCalled()
    expect(addRows).not.toHaveBeenCalled()
    expect(updateRows).not.toHaveBeenCalled()
    expect(reorderRows).not.toHaveBeenCalled()
  })

  it('returns early when list signal is an action (wrong kind)', () => {
    const fn = Object.assign(eventListener(() => { }), { __id: 'test.list' })
    register({ list: fn as any })

    const wrapper = document.createElement('div')
    const state = freshState()
    diff(wrapper, state)

    expect(removeRows).not.toHaveBeenCalled()
  })

  it('returns early when list signal is a computed (wrong kind)', () => {
    const c = Object.assign(computed(() => []), { __id: 'test.list' })
    register({ list: c as any })

    const wrapper = document.createElement('div')
    const state = freshState()
    diff(wrapper, state)

    expect(removeRows).not.toHaveBeenCalled()
  })
})

describe('diff — orchestration', () => {
  it('calls removeRows, addRows, updateRows, reorderRows in order', () => {
    const list = signal([{ id: 'a' }])
    Object.assign(list, { __id: 'test.list' })
    register({ list })

    const wrapper = document.createElement('div')
    const state = freshState()
    diff(wrapper, state)

    expect(removeRows).toHaveBeenCalledTimes(1)
    expect(addRows).toHaveBeenCalledTimes(1)
    expect(updateRows).toHaveBeenCalledTimes(1)
    expect(reorderRows).toHaveBeenCalledTimes(1)

    const removeOrder = vi.mocked(removeRows).mock.invocationCallOrder[0]!
    const addOrder = vi.mocked(addRows).mock.invocationCallOrder[0]!
    const updateOrder = vi.mocked(updateRows).mock.invocationCallOrder[0]!
    const reorderOrder = vi.mocked(reorderRows).mock.invocationCallOrder[0]!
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

    expect(removeRows).toHaveBeenCalledWith(state, items)
    expect(addRows).toHaveBeenCalledWith(wrapper, state, items)
    expect(updateRows).toHaveBeenCalledWith(state, items)
    expect(reorderRows).toHaveBeenCalledWith(wrapper, state, items)
  })
})
