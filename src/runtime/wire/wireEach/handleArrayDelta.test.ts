// @vitest-environment jsdom
// src/runtime/wire/wireEach/handleArrayDelta.test.ts

import { describe, it, expect, vi, beforeEach, beforeAll } from 'vitest'

// Mocks created synchronously BEFORE any imports resolve — guarantees that
// handleArrayDelta's `import { addOneEachItem }` and the test file's import
// point at the same mock object. This avoids the async `vi.mock` factory
// race that caused the mock to only be visible to the test file.
const mocks = vi.hoisted(() => ({
  addOneEachItem: vi.fn(),
  removeOneEachItem: vi.fn(),
  updateOneEachItem: vi.fn(),
  moveOneEachItem: vi.fn(),
  reconcileEachItems: vi.fn(),
}))

// Sync factories — return the hoisted mocks directly. No `await`, no
// `importActual` inside the factory (that's what caused the resolution race).
vi.mock('./addOneEachItem.ts', () => ({ addOneEachItem: mocks.addOneEachItem }))
vi.mock('./removeOneEachItem.ts', () => ({ removeOneEachItem: mocks.removeOneEachItem }))
vi.mock('./updateOneEachItem.ts', () => ({ updateOneEachItem: mocks.updateOneEachItem }))
vi.mock('./moveOneEachItem.ts', () => ({ moveOneEachItem: mocks.moveOneEachItem }))
vi.mock('./reconcileEachItems/reconcileEachItems.ts', () => ({ reconcileEachItems: mocks.reconcileEachItems }))

import { addOneEachItem } from './addOneEachItem.ts'
import { removeOneEachItem } from './removeOneEachItem.ts'
import { updateOneEachItem } from './updateOneEachItem.ts'
import { moveOneEachItem } from './moveOneEachItem.ts'
import { reconcileEachItems } from './reconcileEachItems/reconcileEachItems.ts'
import { handleArrayDelta } from './handleArrayDelta.ts'
import type { EachState, EachRecord } from '../../eachState.ts'

// Attach real impls once. mockClear() preserves impl, so all tests
// (including record.index maintenance) exercise the actual handler logic
// on top of the mock's call recording.
beforeAll(async () => {
  const actualAdd = await vi.importActual<typeof import('./addOneEachItem.ts')>('./addOneEachItem.ts')
  const actualRemove = await vi.importActual<typeof import('./removeOneEachItem.ts')>('./removeOneEachItem.ts')
  const actualUpdate = await vi.importActual<typeof import('./updateOneEachItem.ts')>('./updateOneEachItem.ts')
  const actualMove = await vi.importActual<typeof import('./moveOneEachItem.ts')>('./moveOneEachItem.ts')
  const actualReconcile = await vi.importActual<typeof import('./reconcileEachItems/reconcileEachItems.ts')>('./reconcileEachItems/reconcileEachItems.ts')

  mocks.addOneEachItem.mockImplementation(actualAdd.addOneEachItem)
  mocks.removeOneEachItem.mockImplementation(actualRemove.removeOneEachItem)
  mocks.updateOneEachItem.mockImplementation(actualUpdate.updateOneEachItem)
  mocks.moveOneEachItem.mockImplementation(actualMove.moveOneEachItem)
  mocks.reconcileEachItems.mockImplementation(actualReconcile.reconcileEachItems)
})

beforeEach(() => {
  document.body.innerHTML = ''
  mocks.addOneEachItem.mockClear()
  mocks.removeOneEachItem.mockClear()
  mocks.updateOneEachItem.mockClear()
  mocks.moveOneEachItem.mockClear()
  mocks.reconcileEachItems.mockClear()
})

// ─── helpers ────────────────────────────────────────────────────────────

function setup(keys: string[]) {
  const wrapper = document.createElement('div')
  wrapper.setAttribute('data-state-each', 'test.list')
  wrapper.setAttribute('data-state-key', 'id')

  const records = new Map<string, EachRecord>()
  keys.forEach((k, i) => {
    const el = document.createElement('div')
    el.setAttribute('data-each-item', k)
    wrapper.appendChild(el)
    records.set(k, { item: { id: k }, index: i, elements: [el], bindings: [] })
  })

  const template = document.createElement('template')
  template.setAttribute('data-each-template', '')
  template.innerHTML = '<div data-each-item="__KEY__"></div>'
  wrapper.appendChild(template)
  document.body.appendChild(wrapper)

  const state: EachState = {
    listId: 'test.list',
    keyField: 'id',
    template,
    records,
    childrenOrder: [...keys],
  }
  return { wrapper, state, template }
}

function minimalState(order: string[] = []): EachState {
  return {
    listId: 'test.list',
    keyField: 'id',
    template: null,
    records: new Map(),
    childrenOrder: order,
  }
}

// ─── early return ───────────────────────────────────────────────────────

describe('handleArrayDelta — early return', () => {
  it('returns early when childrenOrder is not set', () => {
    const state: EachState = {
      listId: 'test',
      keyField: 'id',
      template: null,
      records: new Map(),
    }
    handleArrayDelta(document.createElement('div'), state, { kind: 'add', index: 0, item: { id: 'a' } })
    expect(mocks.addOneEachItem).not.toHaveBeenCalled()
  })
})

// ─── dispatch (mock verification) ───────────────────────────────────────

describe('handleArrayDelta — dispatch', () => {
  it('skips move when keyValue at from exists in order but not in records (defensive)', () => {
    // order[0] = 'a' (truthy) but records is empty → hits the `if (!record) return`
    // guard on line 75 (move branch). Mirrors the equivalent remove-branch guard.
    const state = minimalState(['a', 'b'])
    handleArrayDelta(document.createElement('div'), state, { kind: 'move', from: 0, to: 1 })
    expect(mocks.moveOneEachItem).not.toHaveBeenCalled()
  })

  it('dispatches add delta to addOneEachItem', () => {
    const wrapper = document.createElement('div')
    const state = minimalState()
    handleArrayDelta(wrapper, state, { kind: 'add', index: 0, item: { id: 'a', name: 'Alice' } })
    expect(mocks.addOneEachItem).toHaveBeenCalledWith(wrapper, state, { id: 'a', name: 'Alice' }, 0, 'a')
  })

  it('dispatches update delta to updateOneEachItem', () => {
    const wrapper = document.createElement('div')
    const state = minimalState(['a'])
    handleArrayDelta(wrapper, state, { kind: 'update', index: 0, item: { id: 'a', name: 'Alicia' } })
    expect(mocks.updateOneEachItem).toHaveBeenCalledWith(state, 'a', { id: 'a', name: 'Alicia' })
  })

  it('dispatches move delta to moveOneEachItem', () => {
    const wrapper = document.createElement('div')
    const state = minimalState(['a', 'b'])
    state.records.set('a', { item: { id: 'a' }, index: 0, elements: [], bindings: [] })
    handleArrayDelta(wrapper, state, { kind: 'move', from: 0, to: 1 })
    expect(mocks.moveOneEachItem).toHaveBeenCalledWith(wrapper, state, 0, 1, 'a')
  })

  it('dispatches set delta to reconcileEachItems', () => {
    const wrapper = document.createElement('div')
    const state = minimalState()
    const newList = [{ id: 'a' }, { id: 'b' }]
    handleArrayDelta(wrapper, state, { kind: 'set', list: newList })
    expect(mocks.reconcileEachItems).toHaveBeenCalledWith(wrapper, state, newList)
  })

  it('skips remove when keyValue at index is missing', () => {
    const state = minimalState()
    handleArrayDelta(document.createElement('div'), state, { kind: 'remove', index: 5 })
    expect(mocks.removeOneEachItem).not.toHaveBeenCalled()
  })

  it('skips update when keyValue at index is missing', () => {
    const state = minimalState(['a'])
    handleArrayDelta(document.createElement('div'), state, { kind: 'update', index: 5, item: { id: 'x' } })
    expect(mocks.updateOneEachItem).not.toHaveBeenCalled()
  })

  it('skips move when keyValue at from is missing', () => {
    const state = minimalState(['a'])
    handleArrayDelta(document.createElement('div'), state, { kind: 'move', from: 5, to: 0 })
    expect(mocks.moveOneEachItem).not.toHaveBeenCalled()
  })

  it('skips remove when record for key does not exist (defensive)', () => {
    const state = minimalState(['a', 'b'])
    handleArrayDelta(document.createElement('div'), state, { kind: 'remove', index: 0 })
    expect(mocks.removeOneEachItem).not.toHaveBeenCalled()
  })
})

// ─── record.index maintenance ───────────────────────────────────────────

describe('handleArrayDelta — record.index maintenance', () => {
  // ── add ──

  it('add at end — new key gets last index, existing unchanged', () => {
    const { wrapper, state } = setup(['a', 'b'])
    handleArrayDelta(wrapper, state, { kind: 'add', index: 2, item: { id: 'c' } })

    expect(state.records.get('a')!.index).toBe(0)
    expect(state.records.get('b')!.index).toBe(1)
    expect(state.records.get('c')!.index).toBe(2)
  })

  it('add at start — shifts all existing keys up by 1', () => {
    const { wrapper, state } = setup(['b', 'c'])
    handleArrayDelta(wrapper, state, { kind: 'add', index: 0, item: { id: 'a' } })

    expect(state.records.get('a')!.index).toBe(0)
    expect(state.records.get('b')!.index).toBe(1)
    expect(state.records.get('c')!.index).toBe(2)
  })

  it('add in middle — shifts only entries at >= index', () => {
    const { wrapper, state } = setup(['a', 'c', 'd'])
    handleArrayDelta(wrapper, state, { kind: 'add', index: 1, item: { id: 'b' } })

    expect(state.records.get('a')!.index).toBe(0)
    expect(state.records.get('b')!.index).toBe(1)
    expect(state.records.get('c')!.index).toBe(2)
    expect(state.records.get('d')!.index).toBe(3)
  })

  it('add to empty list — new record gets index 0', () => {
    const { wrapper, state } = setup([])
    handleArrayDelta(wrapper, state, { kind: 'add', index: 0, item: { id: 'a' } })

    expect(state.records.size).toBe(1)
    expect(state.records.get('a')!.index).toBe(0)
  })

  // ── remove ──

  it('remove at end — deletes record, no shift', () => {
    const { wrapper, state } = setup(['a', 'b', 'c'])
    handleArrayDelta(wrapper, state, { kind: 'remove', index: 2 })

    expect(state.records.has('c')).toBe(false)
    expect(state.records.get('a')!.index).toBe(0)
    expect(state.records.get('b')!.index).toBe(1)
  })

  it('remove at start — deletes record, shifts rest down by 1', () => {
    const { wrapper, state } = setup(['a', 'b', 'c'])
    handleArrayDelta(wrapper, state, { kind: 'remove', index: 0 })

    expect(state.records.has('a')).toBe(false)
    expect(state.records.get('b')!.index).toBe(0)
    expect(state.records.get('c')!.index).toBe(1)
  })

  it('remove in middle — shifts entries after index down by 1', () => {
    const { wrapper, state } = setup(['a', 'b', 'c', 'd'])
    handleArrayDelta(wrapper, state, { kind: 'remove', index: 1 })

    expect(state.records.get('a')!.index).toBe(0)
    expect(state.records.has('b')).toBe(false)
    expect(state.records.get('c')!.index).toBe(1)
    expect(state.records.get('d')!.index).toBe(2)
  })

  it('remove last remaining item — records empty', () => {
    const { wrapper, state } = setup(['a'])
    handleArrayDelta(wrapper, state, { kind: 'remove', index: 0 })

    expect(state.records.size).toBe(0)
  })

  // ── update ──

  it('update — record.index unchanged', () => {
    const { wrapper, state } = setup(['a', 'b'])
    handleArrayDelta(wrapper, state, { kind: 'update', index: 0, item: { id: 'a', name: 'Alicia' } })

    expect(state.records.get('a')!.index).toBe(0)
    expect(state.records.get('b')!.index).toBe(1)
  })

  // ── move ──

  it('move forward (from < to) — entries in (from, to] shift down, moved lands at to', () => {
    const { wrapper, state } = setup(['a', 'b', 'c', 'd'])
    handleArrayDelta(wrapper, state, { kind: 'move', from: 0, to: 2 })

    expect(state.records.get('a')!.index).toBe(2)
    expect(state.records.get('b')!.index).toBe(0)
    expect(state.records.get('c')!.index).toBe(1)
    expect(state.records.get('d')!.index).toBe(3)
  })

  it('move backward (from > to) — entries in [to, from) shift up, moved lands at to', () => {
    const { wrapper, state } = setup(['a', 'b', 'c', 'd'])
    handleArrayDelta(wrapper, state, { kind: 'move', from: 2, to: 0 })

    expect(state.records.get('c')!.index).toBe(0)
    expect(state.records.get('a')!.index).toBe(1)
    expect(state.records.get('b')!.index).toBe(2)
    expect(state.records.get('d')!.index).toBe(3)
  })

  it('move adjacent forward (0 → 1) — swap indices', () => {
    const { wrapper, state } = setup(['a', 'b', 'c'])
    handleArrayDelta(wrapper, state, { kind: 'move', from: 0, to: 1 })

    expect(state.records.get('a')!.index).toBe(1)
    expect(state.records.get('b')!.index).toBe(0)
    expect(state.records.get('c')!.index).toBe(2)
  })

  it('move adjacent backward (1 → 0) — swap indices', () => {
    const { wrapper, state } = setup(['a', 'b', 'c'])
    handleArrayDelta(wrapper, state, { kind: 'move', from: 1, to: 0 })

    expect(state.records.get('a')!.index).toBe(1)
    expect(state.records.get('b')!.index).toBe(0)
    expect(state.records.get('c')!.index).toBe(2)
  })

  it('move no-op (from === to) — record.index unchanged', () => {
    const { wrapper, state } = setup(['a', 'b', 'c'])
    handleArrayDelta(wrapper, state, { kind: 'move', from: 1, to: 1 })

    expect(state.records.get('a')!.index).toBe(0)
    expect(state.records.get('b')!.index).toBe(1)
    expect(state.records.get('c')!.index).toBe(2)
  })

  it('move first to last — full range shift', () => {
    const { wrapper, state } = setup(['a', 'b', 'c', 'd'])
    handleArrayDelta(wrapper, state, { kind: 'move', from: 0, to: 3 })

    expect(state.records.get('a')!.index).toBe(3)
    expect(state.records.get('b')!.index).toBe(0)
    expect(state.records.get('c')!.index).toBe(1)
    expect(state.records.get('d')!.index).toBe(2)
  })

  it('move last to first — full range shift', () => {
    const { wrapper, state } = setup(['a', 'b', 'c', 'd'])
    handleArrayDelta(wrapper, state, { kind: 'move', from: 3, to: 0 })

    expect(state.records.get('d')!.index).toBe(0)
    expect(state.records.get('a')!.index).toBe(1)
    expect(state.records.get('b')!.index).toBe(2)
    expect(state.records.get('c')!.index).toBe(3)
  })

  // ── set ──

  it('set — delegates index maintenance to reconcileEachItems', () => {
    const { wrapper, state } = setup(['a', 'b'])
    handleArrayDelta(wrapper, state, { kind: 'set', list: [{ id: 'c' }] })

    expect(mocks.reconcileEachItems).toHaveBeenCalledTimes(1)
    expect(state.records.has('c')).toBe(true)
    expect(state.records.get('c')!.index).toBe(0)
  })

  // ── defensive: state without records ──

  it('handles state without records on add (defensive)', () => {
    const state: EachState = {
      listId: 'test.list',
      keyField: 'id',
      template: null,
      records: new Map(),
      childrenOrder: ['a'],
    }
    expect(() => handleArrayDelta(document.createElement('div'), state, { kind: 'add', index: 1, item: { id: 'b' } }))
      .not.toThrow()
    expect(mocks.addOneEachItem).toHaveBeenCalled()
  })
})
