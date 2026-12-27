// @vitest-environment jsdom
// src/runtime/wire/wireEach/wireEach.test.ts

import { describe, it, expect, beforeEach, vi } from 'vitest'

vi.mock('./wireEachFromArray.ts', () => ({ wireEachFromArray: vi.fn() }))

import { wireEach } from './wireEach.ts'
import { wireEachFromArray } from './wireEachFromArray.ts'
import { register, clearRegistry } from '../../registry.ts'
import { getEachState } from '../../eachState.ts'
import { signal } from '../../../fe/signal.ts'
import { computed } from '../../../fe/computed.ts'
import { arr } from '../../../fe/arr/arr.ts'

beforeEach(() => {
  clearRegistry()
  document.body.innerHTML = ''
  vi.clearAllMocks()
})

// ─── helpers ─────────────────────────────────────────────────────────

function setupList(items: unknown[]): any {
  const list = signal(items)
  Object.assign(list, { __id: 'test.list' })
  register({ list })
  return list
}

function setupWrapper(keys: string[]): Element {
  const wrapper = document.createElement('div')
  wrapper.setAttribute('data-state-each', 'test.list')
  wrapper.setAttribute('data-state-key', 'id')

  for (const key of keys) {
    const child = document.createElement('div')
    child.setAttribute('data-each-item', key)
    wrapper.appendChild(child)
  }

  const template = document.createElement('template')
  template.setAttribute('data-each-template', '')
  template.innerHTML = `<div data-each-item="__KEY__"><span data-state-text="__each-item__:__KEY__:name"></span></div>`
  wrapper.appendChild(template)

  document.body.appendChild(wrapper)
  return wrapper
}

describe('wireEach — re-wiring cleanup', () => {
  it('calls the previous cleanup before re-wiring', () => {
    setupList([{ id: 'a', name: 'Alice' }])
    const wrapper = setupWrapper(['a'])
    wireEach(wrapper)

    const firstState = getEachState(wrapper)!
    const spy = vi.fn(firstState.cleanup!)
    firstState.cleanup = spy

    wireEach(wrapper)

    expect(spy).toHaveBeenCalledTimes(1)
  })

  it('is safe to call wireEach on a fresh wrapper (no previous state)', () => {
    setupList([{ id: 'a', name: 'Alice' }])
    const wrapper = setupWrapper(['a'])
    expect(() => wireEach(wrapper)).not.toThrow()
  })
})

// ─── setup ───────────────────────────────────────────────────────────

describe('wireEach — setup', () => {
  it('reads data-state-each and data-state-key into the EachState', () => {
    setupList([{ id: 'a', name: 'Alice' }])
    const wrapper = setupWrapper(['a'])
    wireEach(wrapper)

    const state = getEachState(wrapper)!
    expect(state.listId).toBe('test.list')
    expect(state.keyField).toBe('id')
  })

  it('registers the EachState in the WeakMap', () => {
    setupList([{ id: 'a' }])
    const wrapper = setupWrapper(['a'])
    expect(getEachState(wrapper)).toBeUndefined()
    wireEach(wrapper)
    expect(getEachState(wrapper)).toBeDefined()
  })

  it('discovers the template element', () => {
    setupList([{ id: 'a' }])
    const wrapper = setupWrapper(['a'])
    wireEach(wrapper)

    const state = getEachState(wrapper)!
    expect(state.template).not.toBeNull()
    expect(state.template?.tagName).toBe('TEMPLATE')
  })

  it('discovers existing children and groups by key', () => {
    setupList([{ id: 'a' }, { id: 'b' }])
    const wrapper = setupWrapper(['a', 'b'])
    wireEach(wrapper)

    const state = getEachState(wrapper)!
    expect(state.children.has('a')).toBe(true)
    expect(state.children.has('b')).toBe(true)
    expect(state.children.get('a')).toHaveLength(1)
  })

  it('groups multiple elements with the same key (fragment children)', () => {
    setupList([{ id: 'a', name: 'Alice', count: 1 }])
    const wrapper = document.createElement('div')
    wrapper.setAttribute('data-state-each', 'test.list')
    wrapper.setAttribute('data-state-key', 'id')

    const dt = document.createElement('dt')
    dt.setAttribute('data-each-item', 'a')
    const dd = document.createElement('dd')
    dd.setAttribute('data-each-item', 'a')
    wrapper.appendChild(dt)
    wrapper.appendChild(dd)

    const template = document.createElement('template')
    template.setAttribute('data-each-template', '')
    wrapper.appendChild(template)
    document.body.appendChild(wrapper)

    wireEach(wrapper)

    const state = getEachState(wrapper)!
    expect(state.children.get('a')).toHaveLength(2)
    expect(state.children.get('a')![0]).toBe(dt)
    expect(state.children.get('a')![1]).toBe(dd)
  })

  it('skips direct children with data-each-item="__KEY__"', () => {
    setupList([{ id: 'a' }])
    const wrapper = document.createElement('div')
    wrapper.setAttribute('data-state-each', 'test.list')
    wrapper.setAttribute('data-state-key', 'id')

    const fakeTemplateChild = document.createElement('div')
    fakeTemplateChild.setAttribute('data-each-item', '__KEY__')
    wrapper.appendChild(fakeTemplateChild)

    const childA = document.createElement('div')
    childA.setAttribute('data-each-item', 'a')
    wrapper.appendChild(childA)
    document.body.appendChild(wrapper)

    wireEach(wrapper)

    const state = getEachState(wrapper)!
    expect(state.children.has('__KEY__')).toBe(false)
    expect(state.children.has('a')).toBe(true)
  })

  it('skips children without a data-each-item attribute', () => {
    setupList([{ id: 'a' }])
    const wrapper = document.createElement('div')
    wrapper.setAttribute('data-state-each', 'test.list')
    wrapper.setAttribute('data-state-key', 'id')

    const header = document.createElement('div')
    header.textContent = 'Header'
    wrapper.appendChild(header)

    const childA = document.createElement('div')
    childA.setAttribute('data-each-item', 'a')
    wrapper.appendChild(childA)

    const template = document.createElement('template')
    template.setAttribute('data-each-template', '')
    wrapper.appendChild(template)
    document.body.appendChild(wrapper)

    wireEach(wrapper)

    const state = getEachState(wrapper)!
    expect(state.children.size).toBe(1)
    expect(state.children.has('a')).toBe(true)
  })
})

// ─── early returns ───────────────────────────────────────────────────

describe('wireEach — early returns', () => {
  it('is a no-op when data-state-each is missing', () => {
    const wrapper = document.createElement('div')
    wrapper.setAttribute('data-state-key', 'id')
    document.body.appendChild(wrapper)

    expect(() => wireEach(wrapper)).not.toThrow()
    expect(getEachState(wrapper)).toBeUndefined()
  })

  it('is a no-op when data-state-key is missing', () => {
    const wrapper = document.createElement('div')
    wrapper.setAttribute('data-state-each', 'test.list')
    document.body.appendChild(wrapper)

    expect(() => wireEach(wrapper)).not.toThrow()
    expect(getEachState(wrapper)).toBeUndefined()
  })

  it('is a no-op when the list signal is not in the registry', () => {
    const wrapper = document.createElement('div')
    wrapper.setAttribute('data-state-each', 'nonexistent')
    wrapper.setAttribute('data-state-key', 'id')
    document.body.appendChild(wrapper)

    expect(() => wireEach(wrapper)).not.toThrow()
    expect(getEachState(wrapper)).toBeUndefined()
  })

  it('is a no-op when the source is an action (wrong kind)', () => {
    const fn = Object.assign(() => { }, { __kind: 'action' as const, __id: 'test.fn' })
    register({ fn: fn as any })

    const wrapper = document.createElement('div')
    wrapper.setAttribute('data-state-each', 'test.fn')
    wrapper.setAttribute('data-state-key', 'id')
    document.body.appendChild(wrapper)

    expect(() => wireEach(wrapper)).not.toThrow()
    expect(getEachState(wrapper)).toBeUndefined()
  })

  it('is a no-op when the source is a computed (wrong kind)', () => {
    const c = Object.assign(computed(() => []), { __id: 'test.list' })
    register({ list: c as any })

    const wrapper = document.createElement('div')
    wrapper.setAttribute('data-state-each', 'test.list')
    wrapper.setAttribute('data-state-key', 'id')
    document.body.appendChild(wrapper)

    expect(() => wireEach(wrapper)).not.toThrow()
    expect(getEachState(wrapper)).toBeUndefined()
  })
})

// ─── array signal delegation (covers lines 45-46) ───────────────────

describe('wireEach — array signal delegation', () => {
  it('delegates to wireEachFromArray when the source is an array signal', () => {
    const list = arr([{ id: 'a', name: 'Alice' }])
    Object.assign(list, { __id: 'test.list' })
    register({ list })

    const wrapper = setupWrapper(['a'])
    wireEach(wrapper)

    expect(wireEachFromArray).toHaveBeenCalledTimes(1)
    expect(wireEachFromArray).toHaveBeenCalledWith(wrapper, list, 'test.list', 'id')
  })

  it('returns after delegation without creating an EachState itself', () => {
    // wireEach hands off and returns — the array path (wireEachFromArray)
    // is responsible for state setup. Because it's mocked here, no state
    // gets registered by wireEach itself.
    const list = arr([{ id: 'a' }])
    Object.assign(list, { __id: 'test.list' })
    register({ list })

    const wrapper = setupWrapper(['a'])
    wireEach(wrapper)

    expect(wireEachFromArray).toHaveBeenCalledTimes(1)
    expect(getEachState(wrapper)).toBeUndefined()
  })

  it('does not tear down previous state before array delegation', () => {
    // Order of operations check: the `if (listSignal.__kind === 'array')`
    // check happens BEFORE the `prev?.cleanup?.()` block. Array-signal
    // delegation is responsible for its own cleanup inside
    // wireEachFromArray — wireEach must not double-clean here.
    const list = arr([{ id: 'a' }])
    Object.assign(list, { __id: 'test.list' })
    register({ list })

    const wrapper = setupWrapper(['a'])

    // Seed a previous (signal-based) state and stub its cleanup
    const fakeCleanup = vi.fn()
    const fakeState: any = {
      listId: 'test.list',
      keyField: 'id',
      template: null,
      feEachItems: new Map(),
      feEachItemOrder: ['a'],
      bindings: new Map(),
      lastItems: new Map(),
      itemsByKey: new Map(),
      cleanup: fakeCleanup,
    }
    // Use a signal-based wireEach first to register real state, then swap
    // in our fake cleanup. Simplest way to test that wireEach does NOT
    // call cleanup before the array delegation.
    const realList = setupList([{ id: 'a' }])
    void realList
    wireEach(wrapper)
    const prevState = getEachState(wrapper)!
    prevState.cleanup = fakeCleanup
    fakeCleanup.mockClear()

    // Swap the registered list to an array signal — now re-wire
    clearRegistry()
    register({ list })
    wireEach(wrapper)

    expect(wireEachFromArray).toHaveBeenCalledTimes(1)
    // Cleanup of the previous state is the array path's responsibility,
    // not wireEach's — since wireEachFromArray is mocked, no cleanup fires.
    expect(fakeCleanup).not.toHaveBeenCalled()
  })
})

// ─── wiring existing children + subscription ─────────────────────────────

describe('wireEach — wiring existing children', () => {
  it('wires bindings inside existing children', () => {
    const list = signal([{ id: 'a', name: 'Alice' }])
    Object.assign(list, { __id: 'test.list' })
    register({ list })

    const wrapper = document.createElement('div')
    wrapper.setAttribute('data-state-each', 'test.list')
    wrapper.setAttribute('data-state-key', 'id')

    const childA = document.createElement('div')
    childA.setAttribute('data-each-item', 'a')

    const span = document.createElement('span')
    span.setAttribute('data-state-text', '__each-item__:a:name')
    span.textContent = 'Alice'
    childA.appendChild(span)
    wrapper.appendChild(childA)

    const template = document.createElement('template')
    template.setAttribute('data-each-template', '')
    wrapper.appendChild(template)
    document.body.appendChild(wrapper)

    wireEach(wrapper)

    const state = getEachState(wrapper)!
    expect(state.bindings.get('a')).toHaveLength(1)
    expect(state.bindings.get('a')![0]!.field).toBe('name')
  })

  it('stores a cleanup function from the signal subscription', () => {
    setupList([{ id: 'a' }])
    const wrapper = setupWrapper(['a'])
    wireEach(wrapper)

    const state = getEachState(wrapper)!
    expect(typeof state.cleanup).toBe('function')
  })

  it('subscribes to the list signal — diff runs on initial subscribe', () => {
    // List doesn't have child 'b' — initial subscribe should remove it
    setupList([{ id: 'a', name: 'Alice' }])
    const wrapper = setupWrapper(['a', 'b'])
    wireEach(wrapper)

    expect(wrapper.querySelector('[data-each-item="b"]')).toBeNull()
    expect(wrapper.querySelector('[data-each-item="a"]')).not.toBeNull()
  })
})

// ─── integration — proves modules compose ───────────────────────────

describe('wireEach — integration', () => {
  it('adds new children when items are added', () => {
    const list = setupList([{ id: 'a', name: 'Alice' }])
    const wrapper = setupWrapper(['a'])
    wireEach(wrapper)

    list.set([{ id: 'a', name: 'Alice' }, { id: 'b', name: 'Bob' }])

    expect(wrapper.querySelector('[data-each-item="b"]')).not.toBeNull()
  })

  it('removes children when items are removed', () => {
    const list = setupList([{ id: 'a', name: 'Alice' }, { id: 'b', name: 'Bob' }])
    const wrapper = setupWrapper(['a', 'b'])
    wireEach(wrapper)

    list.set([{ id: 'a', name: 'Alice' }])

    expect(wrapper.querySelector('[data-each-item="a"]')).not.toBeNull()
    expect(wrapper.querySelector('[data-each-item="b"]')).toBeNull()
  })

  it('substitutes __KEY__ when cloning template children', () => {
    const list = setupList([{ id: 'a', name: 'Alice' }])
    const wrapper = setupWrapper(['a'])
    wireEach(wrapper)

    list.set([{ id: 'a', name: 'Alice' }, { id: 'b', name: 'Bob' }])

    const childB = wrapper.querySelector('[data-each-item="b"]')!
    const span = childB.querySelector('[data-state-text]')!
    expect(span.getAttribute('data-state-text')).toBe('__each-item__:b:name')
  })

  it('updates bindings when items change', () => {
    const list = signal([{ id: 'a', name: 'Alice' }])
    Object.assign(list, { __id: 'test.list' })
    register({ list })

    const wrapper = document.createElement('div')
    wrapper.setAttribute('data-state-each', 'test.list')
    wrapper.setAttribute('data-state-key', 'id')

    const childA = document.createElement('div')
    childA.setAttribute('data-each-item', 'a')
    const textA = document.createElement('span')
    textA.setAttribute('data-state-text', '__each-item__:a:name')
    textA.textContent = 'Alice'
    childA.appendChild(textA)
    wrapper.appendChild(childA)

    const template = document.createElement('template')
    template.setAttribute('data-each-template', '')
    template.innerHTML = `<div data-each-item="__KEY__"><span data-state-text="__each-item__:__KEY__:name"></span></div>`
    wrapper.appendChild(template)
    document.body.appendChild(wrapper)

    wireEach(wrapper)

    list.set([{ id: 'a', name: 'Alicia' }])

    expect(textA.textContent).toBe('Alicia')
  })

  it('reorders children to match list order', () => {
    const list = setupList([{ id: 'b', name: 'Bob' }, { id: 'a', name: 'Alice' }])
    const wrapper = setupWrapper(['b', 'a'])
    wireEach(wrapper)

    list.set([{ id: 'a', name: 'Alice' }, { id: 'b', name: 'Bob' }])

    const children = Array.from(wrapper.querySelectorAll('[data-each-item]'))
    expect(children[0]!.getAttribute('data-each-item')).toBe('a')
    expect(children[1]!.getAttribute('data-each-item')).toBe('b')
  })

  it('wires new children via template clone and applies bindings', () => {
    const list = signal([{ id: 'a', name: 'Alice' }])
    Object.assign(list, { __id: 'test.list' })
    register({ list })

    const wrapper = document.createElement('div')
    wrapper.setAttribute('data-state-each', 'test.list')
    wrapper.setAttribute('data-state-key', 'id')

    const childA = document.createElement('div')
    childA.setAttribute('data-each-item', 'a')
    const spanA = document.createElement('span')
    spanA.setAttribute('data-state-text', '__each-item__:a:name')
    spanA.textContent = 'Alice'
    childA.appendChild(spanA)
    wrapper.appendChild(childA)

    const template = document.createElement('template')
    template.setAttribute('data-each-template', '')
    template.innerHTML = `<div data-each-item="__KEY__"><span data-state-text="__each-item__:__KEY__:name"></span></div>`
    wrapper.appendChild(template)
    document.body.appendChild(wrapper)

    wireEach(wrapper)

    list.set([{ id: 'a', name: 'Alice' }, { id: 'b', name: 'Bob' }])

    const childB = wrapper.querySelector('[data-each-item="b"]')!
    const spanB = childB.querySelector('[data-state-text]') as HTMLElement
    expect(spanB.textContent).toBe('Bob')
  })

  it('does not create a new child when no template is present', () => {
    const list = setupList([{ id: 'a', name: 'Alice' }])
    const wrapper = document.createElement('div')
    wrapper.setAttribute('data-state-each', 'test.list')
    wrapper.setAttribute('data-state-key', 'id')

    const childA = document.createElement('div')
    childA.setAttribute('data-each-item', 'a')
    wrapper.appendChild(childA)
    document.body.appendChild(wrapper)

    wireEach(wrapper)
    list.set([{ id: 'a', name: 'Alice' }, { id: 'b', name: 'Bob' }])

    expect(wrapper.querySelector('[data-each-item="b"]')).toBeNull()
  })
})

// ─── nested each ─────────────────────────────────────────────────────

describe('wireEach — nested each', () => {
  function setupNested() {
    const folders = signal([{ id: 'f1', name: 'Folder 1' }])
    Object.assign(folders, { __id: 'test.folders' })
    register({ folders })

    const files = signal([{ id: 'x', name: 'File X' }])
    Object.assign(files, { __id: 'test.files' })
    register({ files })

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
    innerWrapper.appendChild(fileChild)

    const innerTemplate = document.createElement('template')
    innerTemplate.setAttribute('data-each-template', '')
    innerTemplate.innerHTML = `<div data-each-item="__KEY__"></div>`
    innerWrapper.appendChild(innerTemplate)

    folderChild.appendChild(innerWrapper)
    outerWrapper.appendChild(folderChild)

    const outerTemplate = document.createElement('template')
    outerTemplate.setAttribute('data-each-template', '')
    outerTemplate.innerHTML = `<div data-each-item="__KEY__"><div data-state-each="test.files" data-state-key="id"><template data-each-template><div data-each-item="__KEY__"></div></template></div></div>`
    outerWrapper.appendChild(outerTemplate)

    document.body.appendChild(outerWrapper)

    return { folders, files, outerWrapper, innerWrapper }
  }

  it('wires both outer and inner each wrappers', () => {
    const { outerWrapper, innerWrapper } = setupNested()
    wireEach(outerWrapper)

    expect(getEachState(outerWrapper)?.listId).toBe('test.folders')
    expect(getEachState(innerWrapper)?.listId).toBe('test.files')
  })

  it('adds inner child when inner list gains an item', () => {
    const { files, outerWrapper, innerWrapper } = setupNested()
    wireEach(outerWrapper)

    files.set([{ id: 'x', name: 'File X' }, { id: 'y', name: 'File Y' }])

    expect(innerWrapper.querySelector('[data-each-item="y"]')).not.toBeNull()
  })

  it('adds inner wrapper when outer child is added from template', () => {
    const { folders, outerWrapper } = setupNested()
    wireEach(outerWrapper)

    folders.set([{ id: 'f1', name: 'Folder 1' }, { id: 'f2', name: 'Folder 2' }])

    const newFolderChild = outerWrapper.querySelector('[data-each-item="f2"]')!
    expect(newFolderChild).not.toBeNull()
    const newInnerWrapper = newFolderChild.querySelector('[data-state-each="test.files"]')!
    expect(getEachState(newInnerWrapper)?.listId).toBe('test.files')
  })

  it('cleans up nested each subscriptions when an outer child is removed', () => {
    const { folders, outerWrapper, innerWrapper } = setupNested()
    wireEach(outerWrapper)

    const innerState = getEachState(innerWrapper)!
    const cleanupSpy = vi.fn()
    const original = innerState.cleanup!
    innerState.cleanup = () => { cleanupSpy(); original() }

    folders.set([])

    expect(cleanupSpy).toHaveBeenCalledTimes(1)
  })

  it('handles nested wrapper without EachState gracefully', () => {
    const folders = signal([{ id: 'f1', name: 'Folder 1' }])
    Object.assign(folders, { __id: 'test.folders' })
    register({ folders })

    const outerWrapper = document.createElement('div')
    outerWrapper.setAttribute('data-state-each', 'test.folders')
    outerWrapper.setAttribute('data-state-key', 'id')

    const folderChild = document.createElement('div')
    folderChild.setAttribute('data-each-item', 'f1')

    // Nested wrapper that has no EachState (e.g. inner list signal missing)
    const fakeInnerWrapper = document.createElement('div')
    fakeInnerWrapper.setAttribute('data-state-each', 'missing.list')
    fakeInnerWrapper.setAttribute('data-state-key', 'id')
    folderChild.appendChild(fakeInnerWrapper)

    outerWrapper.appendChild(folderChild)
    const outerTemplate = document.createElement('template')
    outerTemplate.setAttribute('data-each-template', '')
    outerTemplate.innerHTML = `<div data-each-item="__KEY__"></div>`
    outerWrapper.appendChild(outerTemplate)

    document.body.appendChild(outerWrapper)
    wireEach(outerWrapper)

    expect(() => folders.set([])).not.toThrow()
  })

  it('populates itemsByKey from the initial list for O(1) child resolution', () => {
    setupList([{ id: 'a', name: 'Alice' }, { id: 'b', name: 'Bob' }])
    const wrapper = setupWrapper(['a', 'b'])
    wireEach(wrapper)

    const state = getEachState(wrapper)!
    expect(state.itemsByKey).toBeDefined()
    expect(state.itemsByKey!.size).toBe(2)
    expect(state.itemsByKey!.get('a')).toEqual({ id: 'a', name: 'Alice' })
    expect(state.itemsByKey!.get('b')).toEqual({ id: 'b', name: 'Bob' })
  })

  it('rebuilds itemsByKey on diff after list change', () => {
    const list = setupList([{ id: 'a', name: 'Alice' }])
    const wrapper = setupWrapper(['a'])
    wireEach(wrapper)

    list.set([{ id: 'a', name: 'Alice' }, { id: 'b', name: 'Bob' }])

    const state = getEachState(wrapper)!
    expect(state.itemsByKey!.size).toBe(2)
    expect(state.itemsByKey!.get('b')).toEqual({ id: 'b', name: 'Bob' })
  })

  it('removes deleted keys from itemsByKey on diff', () => {
    const list = setupList([{ id: 'a', name: 'Alice' }, { id: 'b', name: 'Bob' }])
    const wrapper = setupWrapper(['a', 'b'])
    wireEach(wrapper)

    list.set([{ id: 'a', name: 'Alice' }])

    const state = getEachState(wrapper)!
    expect(state.itemsByKey!.size).toBe(1)
    expect(state.itemsByKey!.has('b')).toBe(false)
  })

  it('populates itemsByKey during initial subscribe via updateEachItems', () => {
    setupList([{ id: 'a', name: 'Alice' }, { id: 'b', name: 'Bob' }])
    const wrapper = setupWrapper(['a', 'b'])
    wireEach(wrapper)

    const state = getEachState(wrapper)!
    expect(state.itemsByKey).toBeDefined()
    expect(state.itemsByKey!.size).toBe(2)
    expect(state.itemsByKey!.get('a')).toEqual({ id: 'a', name: 'Alice' })
    expect(state.itemsByKey!.get('b')).toEqual({ id: 'b', name: 'Bob' })
  })

  it('adds to itemsByKey incrementally on list add', () => {
    const list = setupList([{ id: 'a', name: 'Alice' }])
    const wrapper = setupWrapper(['a'])
    wireEach(wrapper)

    list.set([{ id: 'a', name: 'Alice' }, { id: 'b', name: 'Bob' }])

    const state = getEachState(wrapper)!
    expect(state.itemsByKey!.size).toBe(2)
    expect(state.itemsByKey!.get('b')).toEqual({ id: 'b', name: 'Bob' })
  })

  it('deletes from itemsByKey on list remove', () => {
    const list = setupList([{ id: 'a', name: 'Alice' }, { id: 'b', name: 'Bob' }])
    const wrapper = setupWrapper(['a', 'b'])
    wireEach(wrapper)

    list.set([{ id: 'a', name: 'Alice' }])

    const state = getEachState(wrapper)!
    expect(state.itemsByKey!.size).toBe(1)
    expect(state.itemsByKey!.has('b')).toBe(false)
  })

  it('updates itemsByKey when an item changes', () => {
    const list = setupList([{ id: 'a', name: 'Alice' }])
    const wrapper = setupWrapper(['a'])
    wireEach(wrapper)

    list.set([{ id: 'a', name: 'Alicia' }])

    const state = getEachState(wrapper)!
    expect(state.itemsByKey!.get('a')).toEqual({ id: 'a', name: 'Alicia' })
  })
})

describe('wireEach — validate before cleanup', () => {
  it('preserves the previous state when called with missing attrs', () => {
    setupList([{ id: 'a', name: 'Alice' }])
    const wrapper = setupWrapper(['a'])
    wireEach(wrapper)

    const firstState = getEachState(wrapper)!
    const spy = vi.fn(firstState.cleanup!)
    firstState.cleanup = spy

    // Remove data-state-each — wireEach should not tear down
    wrapper.removeAttribute('data-state-each')
    wireEach(wrapper)

    expect(spy).not.toHaveBeenCalled()
    expect(getEachState(wrapper)).toBe(firstState)
  })

  it('preserves the previous state when called with an unregistered signal', () => {
    setupList([{ id: 'a', name: 'Alice' }])
    const wrapper = setupWrapper(['a'])
    wireEach(wrapper)

    const firstState = getEachState(wrapper)!
    const spy = vi.fn(firstState.cleanup!)
    firstState.cleanup = spy

    // Point at a signal id that doesn't exist
    clearRegistry()
    wireEach(wrapper)

    expect(spy).not.toHaveBeenCalled()
    expect(getEachState(wrapper)).toBe(firstState)
  })

  it('cleans up the previous state when re-wire is valid', () => {
    setupList([{ id: 'a', name: 'Alice' }])
    const wrapper = setupWrapper(['a'])
    wireEach(wrapper)

    const firstState = getEachState(wrapper)!
    const spy = vi.fn(firstState.cleanup!)
    firstState.cleanup = spy

    wireEach(wrapper)

    expect(spy).toHaveBeenCalledTimes(1)
  })
})

describe('wireEach — indexByKey maintenance (O(1) child resolution)', () => {
  it('populates indexByKey from the initial list', () => {
    setupList([{ id: 'a', name: 'Alice' }, { id: 'b', name: 'Bob' }, { id: 'c', name: 'Carol' }])
    const wrapper = setupWrapper(['a', 'b', 'c'])
    wireEach(wrapper)

    const state = getEachState(wrapper)!
    expect(state.indexByKey).toBeDefined()
    expect(state.indexByKey!.size).toBe(3)
    expect(state.indexByKey!.get('a')).toBe(0)
    expect(state.indexByKey!.get('b')).toBe(1)
    expect(state.indexByKey!.get('c')).toBe(2)
  })

  it('rebuilds indexByKey when items are added at the start', () => {
    const list = setupList([{ id: 'b', name: 'Bob' }])
    const wrapper = setupWrapper(['b'])
    wireEach(wrapper)

    list.set([{ id: 'a', name: 'Alice' }, { id: 'b', name: 'Bob' }])

    const state = getEachState(wrapper)!
    expect(state.indexByKey!.get('a')).toBe(0)
    expect(state.indexByKey!.get('b')).toBe(1)
  })

  it('rebuilds indexByKey when items are added at the end', () => {
    const list = setupList([{ id: 'a', name: 'Alice' }])
    const wrapper = setupWrapper(['a'])
    wireEach(wrapper)

    list.set([{ id: 'a', name: 'Alice' }, { id: 'b', name: 'Bob' }, { id: 'c', name: 'Carol' }])

    const state = getEachState(wrapper)!
    expect(state.indexByKey!.get('a')).toBe(0)
    expect(state.indexByKey!.get('b')).toBe(1)
    expect(state.indexByKey!.get('c')).toBe(2)
  })

  it('rebuilds indexByKey when items are removed (subsequent indices shift)', () => {
    const list = setupList([{ id: 'a', name: 'Alice' }, { id: 'b', name: 'Bob' }, { id: 'c', name: 'Carol' }])
    const wrapper = setupWrapper(['a', 'b', 'c'])
    wireEach(wrapper)

    list.set([{ id: 'a', name: 'Alice' }, { id: 'c', name: 'Carol' }])

    const state = getEachState(wrapper)!
    expect(state.indexByKey!.has('b')).toBe(false)
    expect(state.indexByKey!.get('a')).toBe(0)
    expect(state.indexByKey!.get('c')).toBe(1)
  })

  it('rebuilds indexByKey when items are reordered', () => {
    const list = setupList([{ id: 'a', name: 'Alice' }, { id: 'b', name: 'Bob' }, { id: 'c', name: 'Carol' }])
    const wrapper = setupWrapper(['a', 'b', 'c'])
    wireEach(wrapper)

    list.set([{ id: 'c', name: 'Carol' }, { id: 'a', name: 'Alice' }, { id: 'b', name: 'Bob' }])

    const state = getEachState(wrapper)!
    expect(state.indexByKey!.get('c')).toBe(0)
    expect(state.indexByKey!.get('a')).toBe(1)
    expect(state.indexByKey!.get('b')).toBe(2)
  })

  it('preserves indices when an item value changes in-place', () => {
    const list = setupList([{ id: 'a', name: 'Alice' }, { id: 'b', name: 'Bob' }])
    const wrapper = setupWrapper(['a', 'b'])
    wireEach(wrapper)

    list.set([{ id: 'a', name: 'Alicia' }, { id: 'b', name: 'Bob' }])

    const state = getEachState(wrapper)!
    expect(state.indexByKey!.get('a')).toBe(0)
    expect(state.indexByKey!.get('b')).toBe(1)
    expect(state.itemsByKey!.get('a')).toEqual({ id: 'a', name: 'Alicia' })
  })

  it('works with numeric keys — indexByKey is keyed by stringified key', () => {
    const list = signal([{ id: 1, name: 'One' }, { id: 2, name: 'Two' }])
    Object.assign(list, { __id: 'test.list' })
    register({ list })

    const wrapper = document.createElement('div')
    wrapper.setAttribute('data-state-each', 'test.list')
    wrapper.setAttribute('data-state-key', 'id')
    for (const k of ['1', '2']) {
      const c = document.createElement('div')
      c.setAttribute('data-each-item', k)
      wrapper.appendChild(c)
    }
    const tmpl = document.createElement('template')
    tmpl.setAttribute('data-each-template', '')
    wrapper.appendChild(tmpl)
    document.body.appendChild(wrapper)

    wireEach(wrapper)

    const state = getEachState(wrapper)!
    expect(state.indexByKey!.get('1')).toBe(0)
    expect(state.indexByKey!.get('2')).toBe(1)
  })
})
