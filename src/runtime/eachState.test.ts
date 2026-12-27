// @vitest-environment jsdom

// src/runtime/eachState.test.ts

import { describe, it, expect, beforeEach } from 'vitest'
import { setEachState, getEachState, registerEachBinding, type EachState } from './eachState.ts'

let wrapper: Element

beforeEach(() => {
  document.body.innerHTML = ''
  wrapper = document.createElement('div')
})

function freshState(): EachState {
  return {
    listId: 'test.list',
    keyField: 'id',
    template: null,
    children: new Map(),
    bindings: new Map(),
    lastItems: new Map(),
  }
}

describe('setEachState / getEachState', () => {
  it('round-trips state on the same element', () => {
    const state = freshState()
    setEachState(wrapper, state)
    expect(getEachState(wrapper)).toBe(state)
  })

  it('returns undefined for unregistered elements', () => {
    expect(getEachState(wrapper)).toBeUndefined()
  })

  it('overwrites previous state for the same element', () => {
    const a = freshState()
    const b = freshState()
    setEachState(wrapper, a)
    setEachState(wrapper, b)
    expect(getEachState(wrapper)).toBe(b)
  })
})

describe('registerEachBinding', () => {
  it('creates a binding list for a new key', () => {
    const state = freshState()
    registerEachBinding(state, 'a', 'name', () => { })
    expect(state.bindings.get('a')).toHaveLength(1)
    expect(state.bindings.get('a')![0]!.field).toBe('name')
  })

  it('appends to an existing list for the same key', () => {
    const state = freshState()
    registerEachBinding(state, 'a', 'name', () => { })
    registerEachBinding(state, 'a', 'count', () => { })
    expect(state.bindings.get('a')).toHaveLength(2)
  })
})
