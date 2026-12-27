// @vitest-environment jsdom

// src/runtime/wire/wireOnEvent/getCurrentEachItem.test.ts

import { describe, it, expect, beforeEach } from 'vitest'
import { getCurrentEachItem } from './getCurrentEachItem.ts'
import { register, clearRegistry } from '../../registry.ts'
import { setEachState } from '../../eachState.ts'
import { signal } from '../../../fe/signal.ts'
import { eventListener } from '../../../fe/eventListener.ts'

beforeEach(() => {
  clearRegistry()
  document.body.innerHTML = ''
})

function makeEvent(target: Element, currentTarget: Element | null): Event {
  const e = new Event('click')
  Object.defineProperty(e, 'currentTarget', { value: currentTarget, configurable: true })
  return e
}

describe('getCurrentEachItem — early returns', () => {
  it('returns undefined when currentTarget is null', () => {
    const e = new Event('click')
    Object.defineProperty(e, 'currentTarget', { value: null, configurable: true })
    expect(getCurrentEachItem(e)).toBeUndefined()
  })

  it('returns undefined when there is no enclosing data-each-item ancestor', () => {
    const button = document.createElement('button')
    document.body.appendChild(button)
    expect(getCurrentEachItem(makeEvent(button, button))).toBeUndefined()
  })

  it('returns undefined when data-each-item attribute is empty', () => {
    const child = document.createElement('div')
    child.setAttribute('data-each-item', '')
    const button = document.createElement('button')
    child.appendChild(button)
    document.body.appendChild(child)

    expect(getCurrentEachItem(makeEvent(button, button))).toBeUndefined()
  })

  it('returns undefined when there is no enclosing data-state-each wrapper', () => {
    const child = document.createElement('div')
    child.setAttribute('data-each-item', 'a')
    const button = document.createElement('button')
    child.appendChild(button)
    document.body.appendChild(child)

    expect(getCurrentEachItem(makeEvent(button, button))).toBeUndefined()
  })

  it('returns undefined when the each state has not been set up', () => {
    const list = signal([{ id: 'a', name: 'Alice' }])
    Object.assign(list, { __id: 'test.list' })
    register({ list })

    const wrapper = document.createElement('div')
    wrapper.setAttribute('data-state-each', 'test.list')
    wrapper.setAttribute('data-state-key', 'id')
    const child = document.createElement('div')
    child.setAttribute('data-each-item', 'a')
    const button = document.createElement('button')
    child.appendChild(button)
    wrapper.appendChild(child)
    document.body.appendChild(wrapper)

    // No setEachState — getEachState returns undefined
    expect(getCurrentEachItem(makeEvent(button, button))).toBeUndefined()
  })

  it('returns undefined when list signal has been removed from registry', () => {
    const list = signal([{ id: 'a', name: 'Alice' }])
    Object.assign(list, { __id: 'test.list' })
    register({ list })

    const wrapper = document.createElement('div')
    wrapper.setAttribute('data-state-each', 'test.list')
    wrapper.setAttribute('data-state-key', 'id')
    const child = document.createElement('div')
    child.setAttribute('data-each-item', 'a')
    const button = document.createElement('button')
    child.appendChild(button)
    wrapper.appendChild(child)
    document.body.appendChild(wrapper)

    setEachState(wrapper, {
      listId: 'test.list', keyField: 'id', template: null,
      children: new Map([['a', [child]]]),
      bindings: new Map(), lastItems: new Map(),
    })

    clearRegistry()

    expect(getCurrentEachItem(makeEvent(button, button))).toBeUndefined()
  })

  it('returns undefined when list signal is the wrong kind', () => {
    const fn = Object.assign(eventListener(() => { }), { __id: 'test.list' })
    register({ list: fn as any })

    const wrapper = document.createElement('div')
    wrapper.setAttribute('data-state-each', 'test.list')
    wrapper.setAttribute('data-state-key', 'id')
    const child = document.createElement('div')
    child.setAttribute('data-each-item', 'a')
    const button = document.createElement('button')
    child.appendChild(button)
    wrapper.appendChild(child)
    document.body.appendChild(wrapper)

    setEachState(wrapper, {
      listId: 'test.list', keyField: 'id', template: null,
      children: new Map([['a', [child]]]),
      bindings: new Map(), lastItems: new Map(),
    })

    expect(getCurrentEachItem(makeEvent(button, button))).toBeUndefined()
  })

  it('returns undefined when the item is not found in the list', () => {
    const list = signal([{ id: 'a', name: 'Alice' }])
    Object.assign(list, { __id: 'test.list' })
    register({ list })

    const wrapper = document.createElement('div')
    wrapper.setAttribute('data-state-each', 'test.list')
    wrapper.setAttribute('data-state-key', 'id')
    const child = document.createElement('div')
    child.setAttribute('data-each-item', 'zzz')  // not in list
    const button = document.createElement('button')
    child.appendChild(button)
    wrapper.appendChild(child)
    document.body.appendChild(wrapper)

    setEachState(wrapper, {
      listId: 'test.list', keyField: 'id', template: null,
      children: new Map([['zzz', [child]]]),
      bindings: new Map(), lastItems: new Map(),
    })

    expect(getCurrentEachItem(makeEvent(button, button))).toBeUndefined()
  })
})

describe('getCurrentEachItem — happy path', () => {
  it('returns the matching item from the list', () => {
    const items = [{ id: 'a', name: 'Alice' }, { id: 'b', name: 'Bob' }]
    const list = signal(items)
    Object.assign(list, { __id: 'test.list' })
    register({ list })

    const wrapper = document.createElement('div')
    wrapper.setAttribute('data-state-each', 'test.list')
    wrapper.setAttribute('data-state-key', 'id')
    const child = document.createElement('div')
    child.setAttribute('data-each-item', 'a')
    const button = document.createElement('button')
    child.appendChild(button)
    wrapper.appendChild(child)
    document.body.appendChild(wrapper)

    setEachState(wrapper, {
      listId: 'test.list', keyField: 'id', template: null,
      children: new Map([['a', [child]]]),
      bindings: new Map(), lastItems: new Map(),
    })

    const result = getCurrentEachItem(makeEvent(button, button))
    expect(result).toEqual({ id: 'a', name: 'Alice' })
  })

  it('uses the innermost child ancestor for nested each', () => {
    const folders = [{ id: 'f1', name: 'Folder 1' }]
    const files = [{ id: 'x', name: 'File X' }]

    const folderList = signal(folders)
    Object.assign(folderList, { __id: 'test.folders' })
    register({ folders: folderList })

    const fileList = signal(files)
    Object.assign(fileList, { __id: 'test.files' })
    register({ files: fileList })

    const outerWrapper = document.createElement('div')
    outerWrapper.setAttribute('data-state-each', 'test.folders')
    outerWrapper.setAttribute('data-state-key', 'id')

    const folderChild = document.createElement('div')
    folderChild.setAttribute('data-each-item', 'f1')

    const innerWrapper = document.createElement('div')
    innerWrapper.setAttribute('data-state-each', 'test.files')
    innerWrapper.setAttribute('data-state-key', 'id')

    const fileChild = document.createElement('div')
    fileChild.setAttribute('data-each-item', 'x')
    const button = document.createElement('button')
    fileChild.appendChild(button)
    innerWrapper.appendChild(fileChild)
    folderChild.appendChild(innerWrapper)
    outerWrapper.appendChild(folderChild)
    document.body.appendChild(outerWrapper)

    setEachState(outerWrapper, {
      listId: 'test.folders', keyField: 'id', template: null,
      children: new Map([['f1', [folderChild]]]),
      bindings: new Map(), lastItems: new Map(),
    })
    setEachState(innerWrapper, {
      listId: 'test.files', keyField: 'id', template: null,
      children: new Map([['x', [fileChild]]]),
      bindings: new Map(), lastItems: new Map(),
    })

    // closest('[data-each-item]') from button → fileChild (innermost)
    // closest('[data-state-each]') from button → innerWrapper (innermost)
    const result = getCurrentEachItem(makeEvent(button, button))
    expect(result).toEqual({ id: 'x', name: 'File X' })
  })

  it('uses itemsByKey for O(1) lookup when present (prefers over list scan)', () => {
    const list = signal([{ id: 'a', name: 'From list' }])
    Object.assign(list, { __id: 'test.list' })
    register({ list })

    const wrapper = document.createElement('div')
    wrapper.setAttribute('data-state-each', 'test.list')
    wrapper.setAttribute('data-state-key', 'id')
    const child = document.createElement('div')
    child.setAttribute('data-each-item', 'a')
    const button = document.createElement('button')
    child.appendChild(button)
    wrapper.appendChild(child)
    document.body.appendChild(wrapper)

    setEachState(wrapper, {
      listId: 'test.list', keyField: 'id', template: null,
      children: new Map([['a', [child]]]),
      bindings: new Map(), lastItems: new Map(),
      itemsByKey: new Map([['a', { id: 'a', name: 'From itemsByKey' }]]),
    })

    // If O(1) path (itemsByKey) is used → returns 'From itemsByKey'
    // If fallback (list scan) is used → returns 'From list'
    const result = getCurrentEachItem(makeEvent(button, button))
    expect(result).toEqual({ id: 'a', name: 'From itemsByKey' })
  })

  it('falls back to list scan when itemsByKey is not populated', () => {
    const list = signal([{ id: 'a', name: 'Alice' }])
    Object.assign(list, { __id: 'test.list' })
    register({ list })

    const wrapper = document.createElement('div')
    wrapper.setAttribute('data-state-each', 'test.list')
    wrapper.setAttribute('data-state-key', 'id')
    const child = document.createElement('div')
    child.setAttribute('data-each-item', 'a')
    const button = document.createElement('button')
    child.appendChild(button)
    wrapper.appendChild(child)
    document.body.appendChild(wrapper)

    setEachState(wrapper, {
      listId: 'test.list', keyField: 'id', template: null,
      children: new Map([['a', [child]]]),
      bindings: new Map(), lastItems: new Map(),
      // itemsByKey omitted — falls back to list scan
    })

    const result = getCurrentEachItem(makeEvent(button, button))
    expect(result).toEqual({ id: 'a', name: 'Alice' })
  })
})
