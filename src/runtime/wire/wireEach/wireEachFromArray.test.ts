// @vitest-environment jsdom
// src/runtime/wire/wireEach/wireEachFromArray.test.ts

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { clearRegistry } from '../../registry.ts'
import { getEachState } from '../../eachState.ts'
import { wireEachFromArray } from './wireEachFromArray.ts'
import type { ArraySignal } from '../../../types.ts'
import { arr } from '../../../fe/arr/arr.ts'

beforeEach(() => {
  clearRegistry()
  document.body.innerHTML = ''
})

function makeWrapper(keys: string[]): Element {
  const wrapper = document.createElement('div')
  wrapper.setAttribute('data-state-each', 'test.list')
  wrapper.setAttribute('data-state-key', 'id')

  for (const key of keys) {
    const child = document.createElement('div')
    child.setAttribute('data-each-item', key)

    // Mirror the template structure — SSR would have rendered this into
    // each child. Without it, wireTree has no binding to register and
    // update deltas have nothing to apply to.
    const span = document.createElement('span')
    span.setAttribute('data-state-text', `__each-item__:${key}:name`)
    child.appendChild(span)

    wrapper.appendChild(child)
  }

  const template = document.createElement('template')
  template.setAttribute('data-each-template', '')
  template.innerHTML = `<div data-each-item="__KEY__"><span data-state-text="__each-item__:__KEY__:name"></span></div>`
  wrapper.appendChild(template)

  document.body.appendChild(wrapper)
  return wrapper
}

describe('wireEachFromArray — setup', () => {
  it('sets up EachState with feEachItemOrder and delta subscription', () => {
    const list = arr([{ id: 'a', name: 'Alice' }]) as unknown as ArraySignal<unknown>
    const wrapper = makeWrapper(['a'])

    wireEachFromArray(wrapper, list, 'test.list', 'id')

    const state = getEachState(wrapper)!
    expect(state.childrenOrder).toEqual(['a'])
    expect(typeof state.cleanup).toBe('function')
  })

  it('handles SSR mismatch (DOM has fewer items than arr)', () => {
    const list = arr([{ id: 'a', name: 'Alice' }, { id: 'b', name: 'Bob' }]) as unknown as ArraySignal<unknown>
    const wrapper = makeWrapper(['a'])  // missing b

    wireEachFromArray(wrapper, list, 'test.list', 'id')

    // reconcile ran — b added
    expect(wrapper.querySelector('[data-each-item="b"]')).not.toBeNull()
  })
})

describe('wireEachFromArray — delta handling', () => {
  it('handles add delta — new child appears', () => {
    const list = arr([{ id: 'a', name: 'Alice' }])
    const wrapper = makeWrapper(['a'])
    const signal = list as unknown as ArraySignal<unknown>

    wireEachFromArray(wrapper, signal, 'test.list', 'id')

    list.push({ id: 'b', name: 'Bob' })

    expect(wrapper.querySelector('[data-each-item="b"]')).not.toBeNull()
  })

  it('handles remove delta — child removed', () => {
    const list = arr([{ id: 'a', name: 'Alice' }, { id: 'b', name: 'Bob' }])
    const wrapper = makeWrapper(['a', 'b'])

    wireEachFromArray(wrapper, list as unknown as ArraySignal<unknown>, 'test.list', 'id')

    list.removeAt(1)

    expect(wrapper.querySelector('[data-each-item="b"]')).toBeNull()
  })

  it('handles update delta — bindings applied', () => {
    const list = arr([{ id: 'a', name: 'Alice' }])
    const wrapper = makeWrapper(['a'])
    const textA = wrapper.querySelector('[data-state-text]') as HTMLElement

    wireEachFromArray(wrapper, list as unknown as ArraySignal<unknown>, 'test.list', 'id')

    list.updateAt(0, (it) => ({ ...it, name: 'Alicia' }))
    expect(textA.textContent).toBe('Alicia')
  })

  it('handles move delta — DOM order changes', () => {
    const list = arr([{ id: 'a' }, { id: 'b' }, { id: 'c' }])
    const wrapper = makeWrapper(['a', 'b', 'c'])

    wireEachFromArray(wrapper, list as unknown as ArraySignal<unknown>, 'test.list', 'id')

    list.move(0, 2)

    const domOrder = Array.from(wrapper.querySelectorAll('[data-each-item]')).map(e => e.getAttribute('data-each-item'))
    expect(domOrder).toEqual(['b', 'c', 'a'])
  })
})

describe('wireEachFromArray — re-wiring', () => {
  it('cleans up previous state on re-wire', () => {
    const list = arr([{ id: 'a', name: 'Alice' }])
    const wrapper = makeWrapper(['a'])

    wireEachFromArray(wrapper, list as unknown as ArraySignal<unknown>, 'test.list', 'id')
    const firstState = getEachState(wrapper)!
    const spy = vi.fn(firstState.cleanup!)
    firstState.cleanup = spy

    wireEachFromArray(wrapper, list as unknown as ArraySignal<unknown>, 'test.list', 'id')

    expect(spy).toHaveBeenCalledTimes(1)
  })
})
