// @vitest-environment jsdom
// src/runtime/wire/wireEach/handleArrayDelta.test.ts

import { describe, it, expect, vi, beforeEach } from 'vitest'

vi.mock('./addOneEachItem.ts', () => ({ addOneEachItem: vi.fn() }))
vi.mock('./removeOneEachItem.ts', () => ({ removeOneEachItem: vi.fn() }))
vi.mock('./updateOneEachItem.ts', () => ({ updateOneEachItem: vi.fn() }))
vi.mock('./moveOneEachItem.ts', () => ({ moveOneEachItem: vi.fn() }))
vi.mock('./reconcileEachItems/reconcileEachItems.ts', () => ({ reconcileEachItems: vi.fn() }))

import { addOneEachItem } from './addOneEachItem.ts'
import { removeOneEachItem } from './removeOneEachItem.ts'
import { updateOneEachItem } from './updateOneEachItem.ts'
import { moveOneEachItem } from './moveOneEachItem.ts'
import { handleArrayDelta } from './handleArrayDelta.ts'
import type { EachState } from '../../eachState.ts'
import { reconcileEachItems } from './reconcileEachItems/reconcileEachItems.ts'

beforeEach(() => {
  vi.clearAllMocks()
})

function freshState(order: string[]): EachState {
  return {
    listId: 'test.list',
    keyField: 'id',
    template: null,
    feEachItems: new Map(),
    feEachItemOrder: order,
    bindings: new Map(),
    lastItems: new Map(),
  }
}

describe('handleArrayDelta', () => {
  it('returns early when feEachItemOrder is not set', () => {
    const state: EachState = { listId: 'test', keyField: 'id', template: null, feEachItems: new Map(), bindings: new Map(), lastItems: new Map() }
    handleArrayDelta(document.createElement('div'), state, { kind: 'add', index: 0, item: { id: 'a' } })
    expect(addOneEachItem).not.toHaveBeenCalled()
  })

  it('dispatches add delta to addOneEachItem', () => {
    const wrapper = document.createElement('div')
    const state = freshState([])
    handleArrayDelta(wrapper, state, { kind: 'add', index: 0, item: { id: 'a', name: 'Alice' } })
    expect(addOneEachItem).toHaveBeenCalledWith(wrapper, state, { id: 'a', name: 'Alice' }, 0, 'a')
  })

  it('dispatches remove delta to removeOneEachItem', () => {
    const wrapper = document.createElement('div')
    const state = freshState(['a', 'b'])
    handleArrayDelta(wrapper, state, { kind: 'remove', index: 1 })
    expect(removeOneEachItem).toHaveBeenCalledWith(state, 1, 'b')
  })

  it('dispatches update delta to updateOneEachItem', () => {
    const wrapper = document.createElement('div')
    const state = freshState(['a'])
    handleArrayDelta(wrapper, state, { kind: 'update', index: 0, item: { id: 'a', name: 'Alicia' } })
    expect(updateOneEachItem).toHaveBeenCalledWith(state, 'a', { id: 'a', name: 'Alicia' })
  })

  it('dispatches move delta to moveOneEachItem', () => {
    const wrapper = document.createElement('div')
    const state = freshState(['a', 'b'])
    handleArrayDelta(wrapper, state, { kind: 'move', from: 0, to: 1 })
    expect(moveOneEachItem).toHaveBeenCalledWith(wrapper, state, 0, 1, 'a')
  })

  it('dispatches set delta to reconcileEachItems', () => {
    const wrapper = document.createElement('div')
    const state = freshState([])
    const newList = [{ id: 'a' }, { id: 'b' }]
    handleArrayDelta(wrapper, state, { kind: 'set', list: newList })
    expect(reconcileEachItems).toHaveBeenCalledWith(wrapper, state, newList)
  })

  it('skips remove when keyValue at index is missing', () => {
    const wrapper = document.createElement('div')
    const state = freshState([])  // empty order
    handleArrayDelta(wrapper, state, { kind: 'remove', index: 5 })
    expect(removeOneEachItem).not.toHaveBeenCalled()
  })

  it('skips update when keyValue at index is missing (covers line 36 true branch)', () => {
    // order[5] is undefined → the !keyValue guard returns before calling
    // updateOneEachItem.
    const wrapper = document.createElement('div')
    const state = freshState(['a'])
    handleArrayDelta(wrapper, state, { kind: 'update', index: 5, item: { id: 'x', name: 'X' } })
    expect(updateOneEachItem).not.toHaveBeenCalled()
  })

  it('skips move when keyValue at from is missing (covers line 42 true branch)', () => {
    // order[5] is undefined → the !keyValue guard returns before calling
    // moveOneEachItem.
    const wrapper = document.createElement('div')
    const state = freshState(['a'])
    handleArrayDelta(wrapper, state, { kind: 'move', from: 5, to: 0 })
    expect(moveOneEachItem).not.toHaveBeenCalled()
  })
})
