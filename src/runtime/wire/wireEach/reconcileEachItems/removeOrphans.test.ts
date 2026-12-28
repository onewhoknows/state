// @vitest-environment jsdom
// src/runtime/wire/wireEach/reconcileEachItems/removeOrphans.test.ts

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { removeOrphans } from './removeOrphans.ts'
import { setEachState } from '../../../eachState.ts'
import type { EachState, EachRecord } from '../../../eachState.ts'

beforeEach(() => {
  document.body.innerHTML = ''
})

function freshState(): EachState {
  return {
    listId: 'test.list',
    keyField: 'id',
    template: null,
    records: new Map(),
  }
}

function makeRecord(item: unknown, elements: Element[] = []): EachRecord {
  return { item, index: 0, elements, bindings: [] }
}

describe('removeOrphans', () => {
  it('removes records not in newKeys', () => {
    const el = document.createElement('div')
    document.body.appendChild(el)
    const state = freshState()
    state.records.set('a', makeRecord({ id: 'a' }, [el]))

    removeOrphans(state, new Set())

    expect(state.records.has('a')).toBe(false)
    expect(el.isConnected).toBe(false)
  })

  it('keeps records in newKeys', () => {
    const el = document.createElement('div')
    const state = freshState()
    state.records.set('a', makeRecord({ id: 'a' }, [el]))

    removeOrphans(state, new Set(['a']))

    expect(state.records.has('a')).toBe(true)
  })

  it('fast-exits when no orphans exist', () => {
    const el = document.createElement('div')
    const state = freshState()
    state.records.set('a', makeRecord({ id: 'a' }, [el]))

    // newKeys.size === records.size → fast-exit
    removeOrphans(state, new Set(['a']))

    expect(state.records.has('a')).toBe(true)
    expect(el.isConnected).toBe(false) // never appended to body — not removed
  })

  it('removes multiple orphan records', () => {
    const elA = document.createElement('div')
    const elB = document.createElement('div')
    document.body.append(elA, elB)
    const state = freshState()
    state.records.set('a', makeRecord({ id: 'a' }, [elA]))
    state.records.set('b', makeRecord({ id: 'b' }, [elB]))

    removeOrphans(state, new Set())

    expect(state.records.size).toBe(0)
    expect(elA.isConnected).toBe(false)
    expect(elB.isConnected).toBe(false)
  })

  it('keeps records that are in newKeys, removes the rest', () => {
    const elA = document.createElement('div')
    const elB = document.createElement('div')
    document.body.append(elA, elB)
    const state = freshState()
    state.records.set('a', makeRecord({ id: 'a' }, [elA]))
    state.records.set('b', makeRecord({ id: 'b' }, [elB]))

    removeOrphans(state, new Set(['a']))

    expect(state.records.has('a')).toBe(true)
    expect(state.records.has('b')).toBe(false)
    expect(elA.isConnected).toBe(true)
    expect(elB.isConnected).toBe(false)
  })

  it('removes elements from their parent when orphaned', () => {
    const parent = document.createElement('div')
    const el = document.createElement('div')
    parent.appendChild(el)
    document.body.appendChild(parent)
    const state = freshState()
    state.records.set('a', makeRecord({ id: 'a' }, [el]))

    removeOrphans(state, new Set())

    expect(parent.children.length).toBe(0)
  })

  it('cleans up nested each states inside a removed element', () => {
    const removedEl = document.createElement('div')
    const nestedEl = document.createElement('div')
    nestedEl.setAttribute('data-state-each', 'nested.list')
    removedEl.appendChild(nestedEl)

    const nestedCleanup = vi.fn()
    const nestedState: EachState = {
      listId: 'nested.list',
      keyField: 'id',
      template: null,
      records: new Map(),
      cleanup: nestedCleanup,
    }
    setEachState(nestedEl, nestedState)

    const state = freshState()
    state.records.set('a', makeRecord({ id: 'a' }, [removedEl]))

    removeOrphans(state, new Set())

    expect(nestedCleanup).toHaveBeenCalledTimes(1)
  })

  it('does not call cleanup for a nested each with no cleanup function', () => {
    const removedEl = document.createElement('div')
    const nestedEl = document.createElement('div')
    nestedEl.setAttribute('data-state-each', 'nested.list')
    removedEl.appendChild(nestedEl)

    const nestedState: EachState = {
      listId: 'nested.list',
      keyField: 'id',
      template: null,
      records: new Map(),
      // cleanup: undefined — should not throw
    }
    setEachState(nestedEl, nestedState)

    const state = freshState()
    state.records.set('a', makeRecord({ id: 'a' }, [removedEl]))

    expect(() => removeOrphans(state, new Set())).not.toThrow()
  })

  it('does not throw when a nested each element has no registered state', () => {
    const removedEl = document.createElement('div')
    const nestedEl = document.createElement('div')
    nestedEl.setAttribute('data-state-each', 'nested.list')
    removedEl.appendChild(nestedEl)

    const state = freshState()
    state.records.set('a', makeRecord({ id: 'a' }, [removedEl]))

    expect(() => removeOrphans(state, new Set())).not.toThrow()
  })

  it('removes multiple elements per record (fragment children)', () => {
    const el1 = document.createElement('div')
    const el2 = document.createElement('div')
    document.body.append(el1, el2)
    const state = freshState()
    state.records.set('a', makeRecord({ id: 'a' }, [el1, el2]))

    removeOrphans(state, new Set())

    expect(state.records.has('a')).toBe(false)
    expect(el1.isConnected).toBe(false)
    expect(el2.isConnected).toBe(false)
  })
})
