// @vitest-environment jsdom
// src/runtime/wire/wireEach/reconcileEachItems/reconcileEachItems.test.ts

import { describe, it, expect, beforeEach, vi } from 'vitest'

vi.mock('../../wireTree.ts', () => ({ wireTree: vi.fn() }))

import { reconcileEachItems } from './reconcileEachItems.ts'
import type { EachState } from '../../../eachState.ts'

beforeEach(() => {
  document.body.innerHTML = ''
  vi.clearAllMocks()
})

function freshState(order?: string[]): EachState {
  return {
    listId: 'test.list',
    keyField: 'id',
    template: null,
    feEachItems: new Map(),
    feEachItemOrder: order,
    bindings: new Map(),
    lastItems: new Map(),
    itemsByKey: new Map(),
  }
}

describe('reconcileEachItems — orchestrator', () => {
  it('returns orderChanged false for matching list', () => {
    const el = document.createElement('div')
    const state = freshState()
    state.feEachItems.set('a', [el])
    state.lastItems.set('a', { id: 'a' })

    const result = reconcileEachItems(document.createElement('div'), state, [{ id: 'a' }])

    expect(result.orderChanged).toBe(false)
  })

  it('returns orderChanged true when order differs', () => {
    const elA = document.createElement('div')
    const elB = document.createElement('div')
    const state = freshState()
    state.feEachItems.set('a', [elA])
    state.feEachItems.set('b', [elB])
    state.lastItems.set('a', { id: 'a' })
    state.lastItems.set('b', { id: 'b' })

    const result = reconcileEachItems(document.createElement('div'), state, [{ id: 'b' }, { id: 'a' }])

    expect(result.orderChanged).toBe(true)
  })

  it('syncs feEachItemOrder when present', () => {
    const state = freshState(['stale'])
    const result = reconcileEachItems(document.createElement('div'), state, [{ id: 'a' }, { id: 'b' }])

    expect(state.feEachItemOrder).toEqual(['a', 'b'])
    expect(result.orderChanged).toBe(false) // orderChanged reflects after-sync state
  })

  it('does not error when feEachItemOrder is undefined', () => {
    const state = freshState(undefined)
    expect(() => reconcileEachItems(document.createElement('div'), state, [{ id: 'a' }])).not.toThrow()
  })
})
