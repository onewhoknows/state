// @vitest-environment jsdom
// src/runtime/wire/wireModel.test.ts

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { wireModel } from './wireModel.ts'
import { register, clearRegistry } from '../registry.ts'
import { getEachState, setEachState } from '../eachState.ts'
import { signal } from '../../fe/signal.ts'
import { computed } from '../../fe/computed.ts'
import { obj } from '../../fe/obj/obj.ts'
import { arr } from '../../fe/arr/arr.ts'
import { eventListener } from '../../fe/eventListener.ts'
import { subscriberCount } from '../../fe/subscribers/getSubscribers.ts'
import type { EachRecord } from '../eachState.ts'

beforeEach(() => {
  clearRegistry()
  document.body.innerHTML = ''
})

function rec(item: unknown, elements: Element[] = []): EachRecord {
  return { item, index: 0, elements, bindings: [] }
}

// ─── missing attribute / element type guards ─────────────────────────

describe('wireModel — element guards', () => {
  it('is a no-op when data-state-model is missing', () => {
    const input = document.createElement('input')
    document.body.appendChild(input)
    wireModel(input)
    expect(input.value).toBe('')
  })

  it('skips non-input elements (div)', () => {
    const s = Object.assign(signal('initial'), { __id: 'home.name' } as const)
    register({ name: s })
    const div = document.createElement('div')
    div.setAttribute('data-state-model', 'home.name')
    document.body.appendChild(div)

    expect(() => wireModel(div)).not.toThrow()
  })

  it('skips non-input elements (span)', () => {
    const s = Object.assign(signal('initial'), { __id: 'home.name' } as const)
    register({ name: s })
    const span = document.createElement('span')
    span.setAttribute('data-state-model', 'home.name')

    expect(() => wireModel(span)).not.toThrow()
  })

  it('accepts HTMLInputElement', () => {
    const s = Object.assign(signal('initial'), { __id: 'home.name' } as const)
    register({ name: s })
    const input = document.createElement('input')
    input.setAttribute('data-state-model', 'home.name')

    wireModel(input)

    expect(input.value).toBe('initial')
  })

  it('accepts HTMLTextAreaElement', () => {
    const s = Object.assign(signal('initial'), { __id: 'home.bio' } as const)
    register({ bio: s })
    const ta = document.createElement('textarea')
    ta.setAttribute('data-state-model', 'home.bio')

    wireModel(ta)

    expect(ta.value).toBe('initial')
  })
})

// ─── direct signal binding ──────────────────────────────────────────

describe('wireModel — direct signal binding', () => {
  it('initializes input.value from the signal', () => {
    const s = Object.assign(signal('Alice'), { __id: 'home.name' } as const)
    register({ name: s })
    const input = document.createElement('input')
    input.setAttribute('data-state-model', 'home.name')

    wireModel(input)

    expect(input.value).toBe('Alice')
  })

  it('updates input.value when the signal changes', () => {
    const s = Object.assign(signal('Alice'), { __id: 'home.name' } as const)
    register({ name: s })
    const input = document.createElement('input')
    input.setAttribute('data-state-model', 'home.name')

    wireModel(input)
    s.set('Bob')

    expect(input.value).toBe('Bob')
  })

  it('updates the signal when the input fires input event', () => {
    const s = Object.assign(signal('Alice'), { __id: 'home.name' } as const)
    register({ name: s })
    const input = document.createElement('input')
    input.setAttribute('data-state-model', 'home.name')

    wireModel(input)
    input.value = 'Bob'
    input.dispatchEvent(new Event('input'))

    expect(s.get()).toBe('Bob')
  })

  it('converts null signal values to empty string', () => {
    const s = Object.assign(signal<string | null>(null), { __id: 'home.name' } as const)
    register({ name: s })
    const input = document.createElement('input')
    input.setAttribute('data-state-model', 'home.name')

    wireModel(input)

    expect(input.value).toBe('')
  })

  it('converts numeric signal values to string via String()', () => {
    const s = Object.assign(signal(42), { __id: 'home.num' } as const)
    register({ num: s })
    const input = document.createElement('input')
    input.setAttribute('data-state-model', 'home.num')

    wireModel(input)

    expect(input.value).toBe('42')
  })
})

// ─── propSignal binding ─────────────────────────────────────────────

describe('wireModel — propSignal binding', () => {
  it('initializes input.value from the prop', () => {
    const o = obj({ name: 'Alice' })
    Object.assign(o, { __id: 'home.form' })
    register({ form: o })
    const input = document.createElement('input')
    input.setAttribute('data-state-model', 'home.form.name')

    wireModel(input)

    expect(input.value).toBe('Alice')
  })

  it('updates input.value when the prop changes', () => {
    const o = obj({ name: 'Alice' })
    Object.assign(o, { __id: 'home.form' })
    register({ form: o })
    const input = document.createElement('input')
    input.setAttribute('data-state-model', 'home.form.name')

    wireModel(input)
    o.setProp('name', 'Bob')

    expect(input.value).toBe('Bob')
  })

  it('updates the prop when the input fires input event', () => {
    const o = obj({ name: 'Alice' })
    Object.assign(o, { __id: 'home.form' })
    register({ form: o })
    const input = document.createElement('input')
    input.setAttribute('data-state-model', 'home.form.name')

    wireModel(input)
    input.value = 'Bob'
    input.dispatchEvent(new Event('input'))

    expect(o.get().name).toBe('Bob')
  })
})

// ─── invalid sources ────────────────────────────────────────────────

describe('wireModel — invalid sources', () => {
  it('skips when the source is not registered', () => {
    const input = document.createElement('input')
    input.setAttribute('data-state-model', 'nonexistent')

    expect(() => wireModel(input)).not.toThrow()
    expect(input.value).toBe('')
  })

  it('skips a computed source (wrong kind)', () => {
    const c = Object.assign(computed(() => 'value'), { __id: 'home.c' })
    register({ c: c as any })
    const input = document.createElement('input')
    input.setAttribute('data-state-model', 'home.c')

    expect(() => wireModel(input)).not.toThrow()
    expect(input.value).toBe('')
  })

  it('skips an action source (wrong kind)', () => {
    const a = Object.assign(eventListener(() => { }), { __id: 'home.act' } as const)
    register({ act: a })
    const input = document.createElement('input')
    input.setAttribute('data-state-model', 'home.act')

    expect(() => wireModel(input)).not.toThrow()
    expect(input.value).toBe('')
  })

  it('skips an array signal source (wrong kind)', () => {
    const a = arr<number>([1])
    Object.assign(a, { __id: 'home.items' })
    register({ items: a })
    const input = document.createElement('input')
    input.setAttribute('data-state-model', 'home.items')

    expect(() => wireModel(input)).not.toThrow()
    expect(input.value).toBe('')
  })

  it('skips an object signal source (non-prop)', () => {
    const o = obj({ x: 1 })
    Object.assign(o, { __id: 'home.form' })
    register({ form: o })
    const input = document.createElement('input')
    input.setAttribute('data-state-model', 'home.form')

    expect(() => wireModel(input)).not.toThrow()
    expect(input.value).toBe('')
  })
})

// ─── each-field binding ─────────────────────────────────────────────

function setupEachField(
  input: HTMLInputElement,
  listItem: { id: string; name: string } = { id: 'a', name: 'Alice' },
): { wrapper: Element; state: ReturnType<typeof getEachState> } {
  const list = signal([listItem])
  Object.assign(list, { __id: 'test.list' })
  register({ list })

  const wrapper = document.createElement('div')
  wrapper.setAttribute('data-state-each', 'test.list')
  wrapper.setAttribute('data-state-key', 'id')
  const child = document.createElement('div')
  child.setAttribute('data-each-item', 'a')
  child.appendChild(input)
  wrapper.appendChild(child)
  document.body.appendChild(wrapper)

  setEachState(wrapper, {
    listId: 'test.list',
    keyField: 'id',
    template: null,
    records: new Map([['a', rec(listItem, [child])]]),
  })

  return { wrapper, state: getEachState(wrapper) }
}

describe('wireModel — each-field binding', () => {
  it('registers a binding in the each state record', () => {
    const input = document.createElement('input')
    input.setAttribute('data-state-model', '__each-item__:a:name')
    const { state } = setupEachField(input)

    wireModel(input)

    expect(state!.records.get('a')!.bindings).toHaveLength(1)
    expect(state!.records.get('a')!.bindings[0]!.field).toBe('name')
  })

  it('binding.apply sets the input value', () => {
    const input = document.createElement('input')
    input.setAttribute('data-state-model', '__each-item__:a:name')
    const { state } = setupEachField(input)

    wireModel(input)

    const binding = state!.records.get('a')!.bindings[0]!
    binding.apply('Xavier')
    expect(input.value).toBe('Xavier')

    binding.apply(null)
    expect(input.value).toBe('')

    binding.apply(42)
    expect(input.value).toBe('42')
  })

  it('input event updates the list item field', async () => {
    const input = document.createElement('input')
    input.setAttribute('data-state-model', '__each-item__:a:name')
    const { state } = setupEachField(input)

    wireModel(input)
    input.value = 'Alicia'
    input.dispatchEvent(new Event('input'))

    // List item name updated
    const list = document.querySelector('[data-state-each]') as Element
    const listSignal = state!
    expect(list).toBeDefined()
    // Verify via re-lookup — the list signal was updated by the handler
    // (list.get()[0].name should now be 'Alicia')
    const { lookup } = await import('../registry.ts')
    const currentList = lookup('test.list') as { get(): Array<{ id: string; name: string }> }
    expect(currentList.get()[0]).toEqual({ id: 'a', name: 'Alicia' })
  })

  it('input event is a no-op when the list signal is missing from registry', () => {
    const input = document.createElement('input')
    input.setAttribute('data-state-model', '__each-item__:a:name')
    setupEachField(input)

    wireModel(input)
    clearRegistry()  // list is no longer registered

    input.value = 'Xavier'
    expect(() => input.dispatchEvent(new Event('input'))).not.toThrow()
  })

  it('input event is a no-op when the list signal is the wrong kind', () => {
    const input = document.createElement('input')
    input.setAttribute('data-state-model', '__each-item__:a:name')
    const { wrapper } = setupEachField(input)

    // Swap the registered list to an ArraySignal (wrong kind)
    clearRegistry()
    const a = arr([{ id: 'a', name: 'Alice' }])
    Object.assign(a, { __id: 'test.list' })
    register({ list: a })
    expect(wrapper).toBeDefined()

    wireModel(input)
    input.value = 'Xavier'
    expect(() => input.dispatchEvent(new Event('input'))).not.toThrow()
  })

  it('input event is a no-op when the key is not found in the list', () => {
    const input = document.createElement('input')
    input.setAttribute('data-state-model', '__each-item__:a:name')

    // List has only 'b' — key 'a' not present
    const list = signal([{ id: 'b', name: 'Bob' }])
    Object.assign(list, { __id: 'test.list' })
    register({ list })

    const wrapper = document.createElement('div')
    wrapper.setAttribute('data-state-each', 'test.list')
    wrapper.setAttribute('data-state-key', 'id')
    const child = document.createElement('div')
    child.setAttribute('data-each-item', 'a')
    child.appendChild(input)
    wrapper.appendChild(child)
    document.body.appendChild(wrapper)

    setEachState(wrapper, {
      listId: 'test.list',
      keyField: 'id',
      template: null,
      records: new Map([['a', rec({ id: 'a', name: 'Alice' }, [child])]]),
    })

    wireModel(input)
    input.value = 'Xavier'
    input.dispatchEvent(new Event('input'))

    expect(list.get()).toEqual([{ id: 'b', name: 'Bob' }])
  })

  it('skips each-field model when wrapper is missing', () => {
    const input = document.createElement('input')
    input.setAttribute('data-state-model', '__each-item__:a:name')
    document.body.appendChild(input)

    expect(() => wireModel(input)).not.toThrow()
  })

  it('skips each-field model when each state is not set up', () => {
    const wrapper = document.createElement('div')
    wrapper.setAttribute('data-state-each', 'test.list')
    wrapper.setAttribute('data-state-key', 'id')
    const child = document.createElement('div')
    child.setAttribute('data-each-item', 'a')
    const input = document.createElement('input')
    input.setAttribute('data-state-model', '__each-item__:a:name')
    child.appendChild(input)
    wrapper.appendChild(child)
    document.body.appendChild(wrapper)

    expect(() => wireModel(input)).not.toThrow()
  })
})

// ─── WeakRef self-unsubscribe ───────────────────────────────────────

describe('wireModel — WeakRef self-unsubscribe', () => {
  it('self-unsubscribes when the input is GC\'d (direct signal path)', () => {
    const s = signal('initial')
    Object.assign(s, { __id: 'home.name' })
    register({ name: s })

    const input = document.createElement('input')
    input.setAttribute('data-state-model', 'home.name')
    wireModel(input)

    expect(subscriberCount(s)).toBe(1)

    const spy = vi.spyOn(WeakRef.prototype, 'deref').mockImplementation(() => undefined)
    try {
      s.set('updated')
    } finally {
      spy.mockRestore()
    }

    expect(subscriberCount(s)).toBe(0)
  })

  it('self-unsubscribes when the input is GC\'d (propSignal path)', () => {
    const o = obj({ name: 'initial' })
    Object.assign(o, { __id: 'home.form' })
    register({ form: o })

    const input = document.createElement('input')
    input.setAttribute('data-state-model', 'home.form.name')
    wireModel(input)

    // Initial sync works
    expect(input.value).toBe('initial')

    // GC simulation — deref returns undefined → self-unsub path runs
    const spy = vi.spyOn(WeakRef.prototype, 'deref').mockImplementation(() => undefined)
    try {
      o.setProp('name', 'updated')
    } finally {
      spy.mockRestore()
    }

    // Callback bailed on deref === undefined → input not updated
    expect(input.value).toBe('initial')

    // Further updates are no-ops (callback was unsubscribed)
    o.setProp('name', 'more')
    expect(input.value).toBe('initial')
  })
})
