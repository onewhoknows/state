// @vitest-environment jsdom

// src/runtime/eachState.test.ts

import { describe, it, expect, beforeEach } from 'vitest'
import { setEachState, getEachState, registerEachBinding } from './eachState.ts'
import type { EachState } from './eachState.ts'

let wrapper: Element
let state: EachState

beforeEach(() => {
  document.body.innerHTML = ''
  wrapper = document.createElement('div')
  state = {
    listId: 'test.list',
    keyField: 'id',
    template: null,
    records: new Map(),
  }
})

describe('setEachState / getEachState', () => {
  it('returns undefined for an unregistered wrapper', () => {
    expect(getEachState(wrapper)).toBeUndefined()
  })

  it('stores and retrieves state', () => {
    setEachState(wrapper, state)
    expect(getEachState(wrapper)).toBe(state)
  })

  it('overwrites the previous state on re-set', () => {
    setEachState(wrapper, state)
    const next: EachState = { ...state, keyField: 'code' }
    setEachState(wrapper, next)
    expect(getEachState(wrapper)).toBe(next)
  })
})

describe('registerEachBinding', () => {
  it('adds a binding to an existing record', () => {
    state.records.set('a', { item: null, index: 0, elements: [], bindings: [] })

    registerEachBinding(state, 'a', 'name', () => { })

    expect(state.records.get('a')!.bindings).toHaveLength(1)
    expect(state.records.get('a')!.bindings[0]!.field).toBe('name')
  })

  it('adds multiple bindings to the same record', () => {
    state.records.set('a', { item: null, index: 0, elements: [], bindings: [] })

    registerEachBinding(state, 'a', 'name', () => { })
    registerEachBinding(state, 'a', 'count', () => { })

    expect(state.records.get('a')!.bindings).toHaveLength(2)
  })

  it('is a no-op when the record does not exist', () => {
    // Invariant: records are built before wireTree runs, so a missing
    // record means orphaned DOM. Silent no-op — should never crash.
    expect(() => registerEachBinding(state, 'missing', 'name', () => { })).not.toThrow()
    expect(state.records.has('missing')).toBe(false)
  })

  it('preserves the apply callback reference', () => {
    const apply = () => { }
    state.records.set('a', { item: null, index: 0, elements: [], bindings: [] })

    registerEachBinding(state, 'a', 'name', apply)

    expect(state.records.get('a')!.bindings[0]!.apply).toBe(apply)
  })
})
