// @vitest-environment jsdom
// src/runtime/wire/getAnEachItem.test.ts

import { lookup } from '../registry.ts'
import { getEachState } from '../eachState.ts'
import { getAnEachItem } from './getAnEachItem.ts'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { EachItemAccessor } from '../../types.ts'

vi.mock('../registry.ts', () => ({
  lookup: vi.fn(),
}))

vi.mock('../eachState.ts', () => ({
  getEachState: vi.fn(),
}))

type MockEachState = NonNullable<ReturnType<typeof getEachState>>

function createDom(options?: {
  wrapInEach?: boolean
  itemKey?: string | null
  nestedChild?: boolean
}) {
  const opts = options ?? {}
  const wrapInEach = opts.wrapInEach ?? true
  const nestedChild = opts.nestedChild ?? true
  const hasItemKey = Object.prototype.hasOwnProperty.call(opts, 'itemKey')
  const itemKey = hasItemKey ? opts.itemKey : 'item-1'

  const root = document.createElement('div')
  let target: Element = root

  if (wrapInEach) {
    const wrapper = document.createElement('div')
    wrapper.setAttribute('data-state-each', 'todos')
    root.appendChild(wrapper)

    if (hasItemKey && itemKey === undefined) {
      const stray = document.createElement('button')
      wrapper.appendChild(stray)
      target = stray
    } else {
      const itemEl = document.createElement('div')
      if (itemKey) {
        itemEl.setAttribute('data-each-item', itemKey)
      }
      wrapper.appendChild(itemEl)

      if (nestedChild) {
        const button = document.createElement('button')
        button.textContent = 'Delete'
        itemEl.appendChild(button)
        target = button
      } else {
        target = itemEl
      }
    }
  } else {
    const orphan = document.createElement('button')
    root.appendChild(orphan)
    target = orphan
  }

  document.body.appendChild(root)
  return { root, target }
}

// Helper — builds a mock state with all required fields populated.
// `template: null` is the common case (no template element in getAnEachItem's
// scope — it only reads records + keyField + listId).
function mockState(fields: Omit<MockEachState, 'template'> & { template?: HTMLTemplateElement | null }): MockEachState {
  return { template: null, ...fields } as MockEachState
}

describe('getAnEachItem', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('returns undefined when element is not inside [data-each-item]', () => {
    const { target } = createDom({ wrapInEach: true, itemKey: undefined })

    expect(getAnEachItem(target)).toBeUndefined()
    expect(getEachState).not.toHaveBeenCalled()
    expect(lookup).not.toHaveBeenCalled()
  })

  it('returns undefined when [data-each-item] is missing or empty', () => {
    const missingAttr = createDom({ wrapInEach: true, itemKey: null })
    expect(getAnEachItem(missingAttr.target)).toBeUndefined()

    const emptyAttr = createDom({ wrapInEach: true, itemKey: '' })
    expect(getAnEachItem(emptyAttr.target)).toBeUndefined()
  })

  it('returns undefined when element is not inside [data-state-each]', () => {
    const { target } = createDom({ wrapInEach: false })

    expect(getAnEachItem(target)).toBeUndefined()
    expect(getEachState).not.toHaveBeenCalled()
  })

  it('returns undefined when getEachState returns undefined', () => {
    const { target } = createDom({ itemKey: '42' })
    vi.mocked(getEachState).mockReturnValue(undefined)

    expect(getAnEachItem(target)).toBeUndefined()
  })

  // ─── O(1) fast path ──────────────────────────────────────────────────

  it('O(1) fast path — resolves via records when populated', () => {
    const { target } = createDom({ itemKey: '2', nestedChild: true })
    const item1 = { id: 1, title: 'Write tests' }
    const item2 = { id: 2, title: 'Buy milk' }
    const state = mockState({
      listId: 'todos-signal',
      keyField: 'id',
      records: new Map([
        ['1', { item: item1, index: 0, elements: [], bindings: [] }],
        ['2', { item: item2, index: 1, elements: [], bindings: [] }],
      ]),
    })

    vi.mocked(getEachState).mockReturnValue(state)

    const result = getAnEachItem(target) as EachItemAccessor<{ id: number; title: string }>

    expect(typeof result).toBe('function')
    expect(result()).toEqual(item2)
    expect(result.__eachItemKey).toBe(2)
    expect(result.__index).toBe(1)
    expect(result('title').get()).toBe('Buy milk')
    expect(lookup).not.toHaveBeenCalled()
  })

  it('O(1) fast path — index 0 resolves correctly (no falsy check bug)', () => {
    const { target } = createDom({ itemKey: '1' })
    const item1 = { id: 1, title: 'First' }
    const state = mockState({
      listId: 'todos-signal',
      keyField: 'id',
      records: new Map([
        ['1', { item: item1, index: 0, elements: [], bindings: [] }],
      ]),
    })

    vi.mocked(getEachState).mockReturnValue(state)

    const result = getAnEachItem(target) as EachItemAccessor<{ id: number; title: string }>
    expect(result()).toEqual(item1)
    expect(result.__index).toBe(0)
    expect(lookup).not.toHaveBeenCalled()
  })

  it('O(1) fast-exit — returns undefined when records populated but key missing', () => {
    const { target } = createDom({ itemKey: 'missing' })
    const state = mockState({
      listId: 'todos-signal',
      keyField: 'id',
      records: new Map([
        ['1', { item: { id: 1 }, index: 0, elements: [], bindings: [] }],
      ]),
    })

    vi.mocked(getEachState).mockReturnValue(state)

    expect(getAnEachItem(target)).toBeUndefined()
    expect(lookup).not.toHaveBeenCalled()
  })

  it('O(1) fast path — preserves numeric key type in __eachItemKey', () => {
    const { target } = createDom({ itemKey: '42' })
    const item = { id: 42, title: 'The answer' }
    const state = mockState({
      listId: 'todos-signal',
      keyField: 'id',
      records: new Map([
        ['42', { item, index: 5, elements: [], bindings: [] }],
      ]),
    })

    vi.mocked(getEachState).mockReturnValue(state)

    const result = getAnEachItem(target) as EachItemAccessor<{ id: number; title: string }>
    expect(result.__eachItemKey).toBe(42)
    expect(result.__index).toBe(5)
  })

  it('O(1) fast path — preserves string key type in __eachItemKey', () => {
    const { target } = createDom({ itemKey: 'abc' })
    const item = { id: 'abc', title: 'Alpha' }
    const state = mockState({
      listId: 'todos-signal',
      keyField: 'id',
      records: new Map([
        ['abc', { item, index: 3, elements: [], bindings: [] }],
      ]),
    })

    vi.mocked(getEachState).mockReturnValue(state)

    const result = getAnEachItem(target) as EachItemAccessor<{ id: string; title: string }>
    expect(result.__eachItemKey).toBe('abc')
    expect(result.__index).toBe(3)
  })

  it('O(1) fast path — works when called on the [data-each-item] element itself', () => {
    const { target } = createDom({ itemKey: 'a', nestedChild: false })
    const itemA = { id: 'a', label: 'Alpha' }
    const state = mockState({
      listId: 'items-signal',
      keyField: 'id',
      records: new Map([
        ['a', { item: itemA, index: 0, elements: [], bindings: [] }],
      ]),
    })

    vi.mocked(getEachState).mockReturnValue(state)

    const result = getAnEachItem(target) as EachItemAccessor<{ id: string; label: string }>
    expect(result()).toEqual(itemA)
    expect(result.__index).toBe(0)
    expect(lookup).not.toHaveBeenCalled()
  })

  // ─── fallback (records empty or record.item undefined) ──────────────

  it('falls back to signal scan when records is empty', () => {
    const { target } = createDom({ itemKey: '10' })
    const item10 = { id: 10, name: 'Ten' }
    const state = mockState({
      listId: 'numbers-signal',
      keyField: 'id',
      records: new Map(),
    })

    vi.mocked(getEachState).mockReturnValue(state)
    vi.mocked(lookup).mockReturnValue({
      __kind: 'signal',
      get: () => [{ id: 5, name: 'Five' }, item10],
    } as never)

    const result = getAnEachItem(target) as EachItemAccessor<{ id: number; name: string }>
    expect(result()).toEqual(item10)
    expect(result.__index).toBe(1)
    expect(lookup).toHaveBeenCalledWith('numbers-signal')
  })

  it('falls back to signal scan when record exists but item is unprimed (undefined)', () => {
    const { target } = createDom({ itemKey: 'a' })
    const itemA = { id: 'a', name: 'Alice' }
    const state = mockState({
      listId: 'test.list',
      keyField: 'id',
      records: new Map([
        ['a', { item: undefined, index: -1, elements: [], bindings: [] }],
      ]),
    })

    vi.mocked(getEachState).mockReturnValue(state)
    vi.mocked(lookup).mockReturnValue({
      __kind: 'signal',
      get: () => [itemA],
    } as never)

    const result = getAnEachItem(target) as EachItemAccessor<{ id: string; name: string }>
    expect(result()).toEqual(itemA)
    expect(result.__index).toBe(0)
    expect(lookup).toHaveBeenCalledWith('test.list')
  })

  it('resolves via ArraySignal as well as Signal (fast path)', () => {
    const { target } = createDom({ itemKey: 'b' })
    const itemA = { id: 'a', label: 'Alpha' }
    const itemB = { id: 'b', label: 'Beta' }
    const state = mockState({
      listId: 'items-array',
      keyField: 'id',
      records: new Map([
        ['a', { item: itemA, index: 0, elements: [], bindings: [] }],
        ['b', { item: itemB, index: 1, elements: [], bindings: [] }],
      ]),
    })

    vi.mocked(getEachState).mockReturnValue(state)

    const result = getAnEachItem(target) as EachItemAccessor<{ id: string; label: string }>
    expect(result()).toEqual(itemB)
    expect(result.__index).toBe(1)
  })

  it('resolves via ArraySignal as well as Signal (fallback path)', () => {
    const { target } = createDom({ itemKey: 'b' })
    const itemA = { id: 'a', label: 'Alpha' }
    const itemB = { id: 'b', label: 'Beta' }
    const state = mockState({
      listId: 'items-array',
      keyField: 'id',
      records: new Map(),
    })

    vi.mocked(getEachState).mockReturnValue(state)
    vi.mocked(lookup).mockReturnValue({
      __kind: 'array',
      get: () => [itemA, itemB],
    } as never)

    const result = getAnEachItem(target) as EachItemAccessor<{ id: string; label: string }>
    expect(result()).toEqual(itemB)
    expect(result.__index).toBe(1)
  })

  it('returns undefined during fallback if signal is missing or not a signal/array', () => {
    const { target } = createDom({ itemKey: '1' })
    const state = mockState({
      listId: 'not-a-signal',
      keyField: 'id',
      records: new Map(),
    })

    vi.mocked(getEachState).mockReturnValue(state)

    vi.mocked(lookup).mockReturnValue(undefined)
    expect(getAnEachItem(target)).toBeUndefined()

    vi.mocked(lookup).mockReturnValue({ __kind: 'computed' } as never)
    expect(getAnEachItem(target)).toBeUndefined()
  })

  it('returns undefined during fallback when no list item matches childKey', () => {
    const { target } = createDom({ itemKey: '999' })
    const state = mockState({
      listId: 'todos-signal',
      keyField: 'id',
      records: new Map(),
    })

    vi.mocked(getEachState).mockReturnValue(state)
    vi.mocked(lookup).mockReturnValue({
      __kind: 'signal',
      get: () => [{ id: 1 }, { id: 2 }],
    } as never)

    expect(getAnEachItem(target)).toBeUndefined()
  })

  // ─── key-type fallback (fast path & fallback path) ──────────────────

  it('fast path — falls back to DOM string key when item key is boolean', () => {
    const { target } = createDom({ itemKey: 'true' })
    const item = { id: true, label: 'Enabled' }
    const state = mockState({
      listId: 'items-signal',
      keyField: 'id',
      records: new Map([
        ['true', { item, index: 0, elements: [], bindings: [] }],
      ]),
    })

    vi.mocked(getEachState).mockReturnValue(state)

    const result = getAnEachItem(target) as EachItemAccessor<{ id: boolean; label: string }>
    expect(result.__eachItemKey).toBe('true')
    expect(result.__index).toBe(0)
    expect(result()).toEqual(item)
  })

  it('fast path — falls back to DOM string key when item key is undefined', () => {
    const { target } = createDom({ itemKey: 'fallback' })
    const item = { label: 'No id' }
    const state = mockState({
      listId: 'items-signal',
      keyField: 'id',
      records: new Map([
        ['fallback', { item, index: 2, elements: [], bindings: [] }],
      ]),
    })

    vi.mocked(getEachState).mockReturnValue(state)

    const result = getAnEachItem(target) as EachItemAccessor<{ label: string }>
    expect(result.__eachItemKey).toBe('fallback')
    expect(result.__index).toBe(2)
  })

  it('fallback scan — falls back to DOM string key when item key is boolean', () => {
    const { target } = createDom({ itemKey: 'false' })
    const item = { id: false, label: 'Disabled' }
    const state = mockState({
      listId: 'items-signal',
      keyField: 'id',
      records: new Map(),
    })

    vi.mocked(getEachState).mockReturnValue(state)
    vi.mocked(lookup).mockReturnValue({
      __kind: 'signal',
      get: () => [item],
    } as never)

    const result = getAnEachItem(target) as EachItemAccessor<{ id: boolean; label: string }>
    expect(result.__eachItemKey).toBe('false')
    expect(result.__index).toBe(0)
  })

  it('fallback scan — falls back to DOM string key when item key is undefined', () => {
    const { target } = createDom({ itemKey: 'undefined' })
    const item = { label: 'No id' }
    const state = mockState({
      listId: 'items-signal',
      keyField: 'id',
      records: new Map(),
    })

    vi.mocked(getEachState).mockReturnValue(state)
    vi.mocked(lookup).mockReturnValue({
      __kind: 'signal',
      get: () => [item],
    } as never)

    const result = getAnEachItem(target) as EachItemAccessor<{ label: string }>
    // findIndex: String(undefined) === 'undefined' → match
    expect(result.__eachItemKey).toBe('undefined')
    expect(result.__index).toBe(0)
  })
})
