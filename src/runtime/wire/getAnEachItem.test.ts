// @vitest-environment jsdom

// src/runtime/wire/getAnEachItem.test.ts

import { lookup } from '../registry.ts'
import { getEachState } from '../eachState.ts'
import { getAnEachItem } from './getAnEachItem.ts'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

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

  it('resolves via O(1) itemsByKey lookup when non-empty', () => {
    const { target } = createDom({ itemKey: '2', nestedChild: true })
    const item2 = { id: 2, title: 'Buy milk' }
    const state: MockEachState = {
      listId: 'todos-signal',
      keyField: 'id',
      itemsByKey: new Map<string, unknown>([
        ['1', { id: 1, title: 'Write tests' }],
        ['2', item2],
      ]),
    } as MockEachState

    vi.mocked(getEachState).mockReturnValue(state)

    expect(getAnEachItem(target)).toBe(item2)
    expect(lookup).not.toHaveBeenCalled()
  })

  it('returns undefined when itemsByKey is non-empty but does not contain childKey', () => {
    const { target } = createDom({ itemKey: 'missing' })
    const state: MockEachState = {
      listId: 'todos-signal',
      keyField: 'id',
      itemsByKey: new Map<string, unknown>([['1', { id: 1 }]]),
    } as MockEachState

    vi.mocked(getEachState).mockReturnValue(state)

    expect(getAnEachItem(target)).toBeUndefined()
    expect(lookup).not.toHaveBeenCalled()
  })

  it('supports calling directly on the [data-each-item] element itself', () => {
    const { target } = createDom({ itemKey: 'a', nestedChild: false })
    const itemA = { id: 'a', label: 'Alpha' }
    const state: MockEachState = {
      listId: 'items-signal',
      keyField: 'id',
      itemsByKey: new Map<string, unknown>([['a', itemA]]),
    } as MockEachState

    vi.mocked(getEachState).mockReturnValue(state)

    expect(getAnEachItem(target)).toBe(itemA)
  })

  it('falls back to signal scan when itemsByKey is empty or undefined', () => {
    const { target } = createDom({ itemKey: '10' })
    const item10 = { id: 10, name: 'Ten' }
    const state: MockEachState = {
      listId: 'numbers-signal',
      keyField: 'id',
      itemsByKey: new Map(),
    } as MockEachState

    vi.mocked(getEachState).mockReturnValue(state)
    vi.mocked(lookup).mockReturnValue({
      __kind: 'signal',
      get: () => [{ id: 5, name: 'Five' }, item10],
    } as never)

    expect(getAnEachItem(target)).toBe(item10)
    expect(lookup).toHaveBeenCalledWith('numbers-signal')
  })

  it('returns undefined during fallback if signal is missing or not a signal', () => {
    const { target } = createDom({ itemKey: '1' })
    const state: MockEachState = {
      listId: 'not-a-signal',
      keyField: 'id',
    } as MockEachState

    vi.mocked(getEachState).mockReturnValue(state)

    vi.mocked(lookup).mockReturnValue(undefined)
    expect(getAnEachItem(target)).toBeUndefined()

    vi.mocked(lookup).mockReturnValue({ __kind: 'computed' } as never)
    expect(getAnEachItem(target)).toBeUndefined()
  })

  it('returns undefined during fallback when no list item matches childKey', () => {
    const { target } = createDom({ itemKey: '999' })
    const state: MockEachState = {
      listId: 'todos-signal',
      keyField: 'id',
    } as MockEachState

    vi.mocked(getEachState).mockReturnValue(state)
    vi.mocked(lookup).mockReturnValue({
      __kind: 'signal',
      get: () => [{ id: 1 }, { id: 2 }],
    } as never)

    expect(getAnEachItem(target)).toBeUndefined()
  })
})
