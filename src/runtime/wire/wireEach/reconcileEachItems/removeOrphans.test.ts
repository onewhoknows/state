// @vitest-environment jsdom
// src/runtime/wire/wireEach/reconcileEachItems/removeOrphans.test.ts

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { removeOrphans } from './removeOrphans.ts'
import { setEachState, type EachState } from '../../../eachState.ts'

beforeEach(() => {
  document.body.innerHTML = ''
})

function freshState(): EachState {
  return {
    listId: 'test.list',
    keyField: 'id',
    template: null,
    feEachItems: new Map(),
    bindings: new Map(),
    lastItems: new Map(),
    itemsByKey: new Map(),
  }
}

describe('removeOrphans — early return', () => {
  it('returns early when matched >= feEachItems.size (no orphans)', () => {
    const el = document.createElement('div')
    const state = freshState()
    state.feEachItems.set('a', [el])
    const spy = vi.spyOn(el, 'remove')

    removeOrphans(state, new Set(['a']), 1)

    expect(spy).not.toHaveBeenCalled()
  })
})

describe('removeOrphans — orphan removal', () => {
  it('removes elements for keys not in newKeys', () => {
    const elA = document.createElement('div')
    const elB = document.createElement('div')
    const wrapper = document.createElement('div')
    wrapper.appendChild(elA)
    wrapper.appendChild(elB)
    document.body.appendChild(wrapper)

    const state = freshState()
    state.feEachItems.set('a', [elA])
    state.feEachItems.set('b', [elB])
    state.bindings.set('b', [{ field: 'name', apply: vi.fn() }])
    state.lastItems.set('b', { id: 'b' })
    state.itemsByKey!.set('b', { id: 'b' })

    removeOrphans(state, new Set(['a']), 1)

    expect(elA.parentNode).toBe(wrapper)
    expect(elB.parentNode).toBeNull()
    expect(state.feEachItems.has('b')).toBe(false)
    expect(state.bindings.has('b')).toBe(false)
    expect(state.lastItems.has('b')).toBe(false)
    expect(state.itemsByKey!.has('b')).toBe(false)
  })

  it('skips querySelectorAll on leaf elements (no children)', () => {
    const el = document.createElement('div')
    const state = freshState()
    state.feEachItems.set('a', [el])

    const spy = vi.spyOn(el, 'querySelectorAll')

    removeOrphans(state, new Set(), 0)

    expect(spy).not.toHaveBeenCalled()
  })

  it('scans children when element has children (nested each detection)', () => {
    const el = document.createElement('div')
    el.appendChild(document.createElement('span'))
    const state = freshState()
    state.feEachItems.set('a', [el])

    const spy = vi.spyOn(el, 'querySelectorAll')

    removeOrphans(state, new Set(), 0)

    expect(spy).toHaveBeenCalledWith('[data-state-each]')
  })

  it('cleans up nested each wrappers before removal', () => {
    const cleanupSpy = vi.fn()
    const innerWrapper = document.createElement('div')
    innerWrapper.setAttribute('data-state-each', 'inner.list')
    setEachState(innerWrapper, {
      listId: 'inner.list',
      keyField: 'id',
      template: null,
      feEachItems: new Map(),
      bindings: new Map(),
      lastItems: new Map(),
      cleanup: cleanupSpy,
    })

    const el = document.createElement('div')
    el.appendChild(innerWrapper)
    const wrapper = document.createElement('div')
    wrapper.appendChild(el)
    document.body.appendChild(wrapper)

    const state = freshState()
    state.feEachItems.set('a', [el])

    removeOrphans(state, new Set(), 0)

    expect(cleanupSpy).toHaveBeenCalledTimes(1)
  })
})
