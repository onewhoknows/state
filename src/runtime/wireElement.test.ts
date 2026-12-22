// @vitest-environment jsdom
// src/runtime/wireElement.test.ts

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { wireElement } from './wireElement.ts'
import { register, clearRegistry } from './registry.ts'
import { signal } from '../fe/signal.ts'
import { computed } from '../fe/computed.ts'
import { action } from '../fe/action.ts'

beforeEach(() => {
  clearRegistry()
  document.body.innerHTML = ''
})

describe('wireElement — data-state-text', () => {
  it('wires textContent to a signal', () => {
    const s = Object.assign(signal('initial'), { __id: 'home.greeting' } as const)
    register({ greeting: s })
    const el = document.createElement('span')
    el.setAttribute('data-state-text', 'home.greeting')
    wireElement(el)
    expect(el.textContent).toBe('initial')
    s.set('updated')
    expect(el.textContent).toBe('updated')
  })

  it('wires textContent to a computed', () => {
    const num = signal(1)
    const doubled = Object.assign(computed(() => num.get() * 2), { __id: 'home.doubled' } as const)
    register({ doubled })
    const el = document.createElement('span')
    el.setAttribute('data-state-text', 'home.doubled')
    wireElement(el)
    expect(el.textContent).toBe('2')
    num.set(5)
    expect(el.textContent).toBe('10')
  })

  it('skips when source not found', () => {
    const el = document.createElement('span')
    el.setAttribute('data-state-text', 'nonexistent')
    expect(() => wireElement(el)).not.toThrow()
  })

  it('skips when source is an action', () => {
    const a = Object.assign(action(() => { }), { __id: 'home.fn' } as const)
    register({ fn: a })
    const el = document.createElement('span')
    el.setAttribute('data-state-text', 'home.fn')
    wireElement(el)
    expect(el.textContent).toBe('')
  })
})

describe('wireElement — data-state-attribute (static value)', () => {
  it('sets attribute when condition is true', () => {
    const flag = Object.assign(signal(true), { __id: 'home.isPos' } as const)
    register({ isPos: flag })
    const el = document.createElement('div')
    el.setAttribute('data-state-attribute', JSON.stringify({ condition: 'home.isPos', name: 'class', value: 'positive' }))
    wireElement(el)
    expect(el.getAttribute('class')).toBe('positive')
  })

  it('removes attribute when condition is false', () => {
    const flag = Object.assign(signal(false), { __id: 'home.isPos' } as const)
    register({ isPos: flag })
    const el = document.createElement('div')
    el.setAttribute('class', 'existing')
    el.setAttribute('data-state-attribute', JSON.stringify({ condition: 'home.isPos', name: 'class', value: 'positive' }))
    wireElement(el)
    expect(el.getAttribute('class')).toBeNull()
  })

  it('toggles attribute on signal change', () => {
    const flag = Object.assign(signal(false), { __id: 'home.isPos' } as const)
    register({ isPos: flag })
    const el = document.createElement('div')
    el.setAttribute('data-state-attribute', JSON.stringify({ condition: 'home.isPos', name: 'class', value: 'positive' }))
    wireElement(el)
    expect(el.getAttribute('class')).toBeNull()
    flag.set(true)
    expect(el.getAttribute('class')).toBe('positive')
    flag.set(false)
    expect(el.getAttribute('class')).toBeNull()
  })

  it('handles empty attribute values', () => {
    const flag = Object.assign(signal(true), { __id: 'home.disabled' } as const)
    register({ disabled: flag })
    const el = document.createElement('button')
    el.setAttribute('data-state-attribute', JSON.stringify({ condition: 'home.disabled', name: 'disabled', value: '' }))
    wireElement(el)
    expect(el.hasAttribute('disabled')).toBe(true)
  })

  it('handles | in attribute values', () => {
    const flag = Object.assign(signal(true), { __id: 'home.flag' } as const)
    register({ flag })
    const el = document.createElement('div')
    el.setAttribute('data-state-attribute', JSON.stringify({ condition: 'home.flag', name: 'title', value: 'hello|world' }))
    wireElement(el)
    expect(el.getAttribute('title')).toBe('hello|world')
  })
})

describe('wireElement — data-state-attribute (dynamic value)', () => {
  it('sets attribute using value signal when condition is true', () => {
    const flag = Object.assign(signal(true), { __id: 'home.isPos' } as const)
    const title = Object.assign(signal('initial'), { __id: 'home.title' } as const)
    register({ isPos: flag, title })
    const el = document.createElement('div')
    el.setAttribute('data-state-attribute', JSON.stringify({ condition: 'home.isPos', name: 'title', valueSignal: 'home.title' }))
    wireElement(el)
    expect(el.getAttribute('title')).toBe('initial')
  })

  it('updates attribute when value signal changes while condition is true', () => {
    const flag = Object.assign(signal(true), { __id: 'home.isPos' } as const)
    const title = Object.assign(signal('a'), { __id: 'home.title' } as const)
    register({ isPos: flag, title })
    const el = document.createElement('div')
    el.setAttribute('data-state-attribute', JSON.stringify({ condition: 'home.isPos', name: 'title', valueSignal: 'home.title' }))
    wireElement(el)
    title.set('b')
    expect(el.getAttribute('title')).toBe('b')
  })

  it('does not update attribute when value changes while condition is false', () => {
    const flag = Object.assign(signal(false), { __id: 'home.isPos' } as const)
    const title = Object.assign(signal('a'), { __id: 'home.title' } as const)
    register({ isPos: flag, title })
    const el = document.createElement('div')
    el.setAttribute('data-state-attribute', JSON.stringify({ condition: 'home.isPos', name: 'title', valueSignal: 'home.title' }))
    wireElement(el)
    title.set('b')
    expect(el.getAttribute('title')).toBeNull()
  })

  it('skips when value signal is not found', () => {
    const flag = Object.assign(signal(true), { __id: 'home.isPos' } as const)
    register({ isPos: flag })
    const el = document.createElement('div')
    el.setAttribute('data-state-attribute', JSON.stringify({ condition: 'home.isPos', name: 'title', valueSignal: 'nonexistent' }))
    expect(() => wireElement(el)).not.toThrow()
  })

  it('skips when value signal is an action', () => {
    const flag = Object.assign(signal(true), { __id: 'home.isPos' } as const)
    const a = Object.assign(action(() => { }), { __id: 'home.fn' } as const)
    register({ isPos: flag, fn: a })
    const el = document.createElement('div')
    el.setAttribute('data-state-attribute', JSON.stringify({ condition: 'home.isPos', name: 'title', valueSignal: 'home.fn' }))
    expect(() => wireElement(el)).not.toThrow()
  })
})

describe('wireElement — data-state-attribute (invalid payloads)', () => {
  it('skips invalid JSON', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-attribute', 'not json')
    expect(() => wireElement(el)).not.toThrow()
  })

  it('skips non-object JSON', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-attribute', '"string"')
    expect(() => wireElement(el)).not.toThrow()
  })

  it('skips when condition is not a string', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-attribute', JSON.stringify({ condition: 123, name: 'x', value: 'y' }))
    expect(() => wireElement(el)).not.toThrow()
  })

  it('skips when name is not a string', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-attribute', JSON.stringify({ condition: 'x', name: 123, value: 'y' }))
    expect(() => wireElement(el)).not.toThrow()
  })

  it('skips when condition source is not found', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-attribute', JSON.stringify({ condition: 'nonexistent', name: 'class', value: 'test' }))
    expect(() => wireElement(el)).not.toThrow()
  })

  it('skips when condition source is an action', () => {
    const a = Object.assign(action(() => { }), { __id: 'home.fn' } as const)
    register({ fn: a })
    const el = document.createElement('div')
    el.setAttribute('data-state-attribute', JSON.stringify({ condition: 'home.fn', name: 'class', value: 'test' }))
    expect(() => wireElement(el)).not.toThrow()
  })

  it('skips when neither value nor valueSignal is a string', () => {
    const flag = Object.assign(signal(true), { __id: 'home.f' } as const)
    register({ f: flag })
    const el = document.createElement('div')
    el.setAttribute('data-state-attribute', JSON.stringify({ condition: 'home.f', name: 'class', value: 123 }))
    expect(() => wireElement(el)).not.toThrow()
  })
})

describe('wireElement — data-state-model', () => {
  it('sets input value from signal on wire', () => {
    const name = Object.assign(signal('initial'), { __id: 'home.name' } as const)
    register({ name })
    const input = document.createElement('input')
    input.setAttribute('data-state-model', 'home.name')
    wireElement(input)
    expect(input.value).toBe('initial')
  })

  it('updates signal when input fires input event', () => {
    const name = Object.assign(signal(''), { __id: 'home.name' } as const)
    register({ name })
    const input = document.createElement('input')
    input.setAttribute('data-state-model', 'home.name')
    wireElement(input)
    input.value = 'typed'
    input.dispatchEvent(new Event('input'))
    expect(name.get()).toBe('typed')
  })

  it('updates input value when signal changes', () => {
    const name = Object.assign(signal('a'), { __id: 'home.name' } as const)
    register({ name })
    const input = document.createElement('input')
    input.setAttribute('data-state-model', 'home.name')
    wireElement(input)
    name.set('b')
    expect(input.value).toBe('b')
  })

  it('works with textarea', () => {
    const bio = Object.assign(signal('hello'), { __id: 'home.bio' } as const)
    register({ bio })
    const ta = document.createElement('textarea')
    ta.setAttribute('data-state-model', 'home.bio')
    wireElement(ta)
    expect(ta.value).toBe('hello')
  })

  it('skips when source not found', () => {
    const input = document.createElement('input')
    input.setAttribute('data-state-model', 'nonexistent')
    expect(() => wireElement(input)).not.toThrow()
  })

  it('skips when source is computed', () => {
    const c = Object.assign(computed(() => 'x'), { __id: 'home.c' } as const)
    register({ c })
    const input = document.createElement('input')
    input.setAttribute('data-state-model', 'home.c')
    expect(() => wireElement(input)).not.toThrow()
    expect(input.value).toBe('')
  })

  it('skips when element is not input or textarea', () => {
    const name = Object.assign(signal('x'), { __id: 'home.name' } as const)
    register({ name })
    const div = document.createElement('div')
    div.setAttribute('data-state-model', 'home.name')
    expect(() => wireElement(div)).not.toThrow()
  })

  it('coerces null/undefined signal values to empty string', () => {
    const name = Object.assign(signal<string | null | undefined>(null), { __id: 'home.name' } as const)
    register({ name })
    const input = document.createElement('input')
    input.setAttribute('data-state-model', 'home.name')
    wireElement(input)
    expect(input.value).toBe('')

    name.set(undefined)
    expect(input.value).toBe('')
  })
})

describe('wireElement — data-state-on-*', () => {
  it('adds a click listener via JSON payload', () => {
    const handler = vi.fn()
    const a = Object.assign(action((e: Event) => handler(e)), { __id: 'home.click' } as const)
    register({ click: a })
    const el = document.createElement('button')
    el.setAttribute('data-state-on-click', JSON.stringify({ id: 'home.click', args: [] }))
    wireElement(el)
    el.dispatchEvent(new Event('click'))
    expect(handler).toHaveBeenCalledTimes(1)
  })

  it('handles any event name', () => {
    const handler = vi.fn()
    const a = Object.assign(action((e: Event) => handler(e)), { __id: 'home.key' } as const)
    register({ key: a })
    const el = document.createElement('input')
    el.setAttribute('data-state-on-keydown', JSON.stringify({ id: 'home.key', args: [] }))
    wireElement(el)
    el.dispatchEvent(new Event('keydown'))
    expect(handler).toHaveBeenCalledTimes(1)
  })

  it('passes extra args to the action', () => {
    const handler = vi.fn()
    const a = Object.assign(
      action((e: Event, arg: { id: number }) => handler(e, arg)),
      { __id: 'home.deleteTodo' } as const,
    )
    register({ deleteTodo: a })
    const el = document.createElement('button')
    el.setAttribute('data-state-on-click', JSON.stringify({ id: 'home.deleteTodo', args: [{ id: 42 }] }))
    wireElement(el)
    const event = new Event('click')
    el.dispatchEvent(event)
    expect(handler).toHaveBeenCalledWith(event, { id: 42 })
  })

  it('defaults args to [] when missing from payload', () => {
    const handler = vi.fn()
    const a = Object.assign(action((e: Event) => handler(e)), { __id: 'home.click' } as const)
    register({ click: a })
    const el = document.createElement('button')
    el.setAttribute('data-state-on-click', JSON.stringify({ id: 'home.click' }))
    wireElement(el)
    el.dispatchEvent(new Event('click'))
    expect(handler).toHaveBeenCalledTimes(1)
  })

  it('applies listener options when provided', () => {
    const addEventListenerSpy = vi.spyOn(HTMLButtonElement.prototype, 'addEventListener')
    const handler = vi.fn()
    const a = Object.assign(action((e: Event) => handler(e)), { __id: 'home.click' } as const)
    register({ click: a })
    const el = document.createElement('button')
    el.setAttribute('data-state-on-click', JSON.stringify({ id: 'home.click', args: [], options: { passive: true } }))
    wireElement(el)
    expect(addEventListenerSpy).toHaveBeenCalledWith('click', expect.any(Function), { passive: true })
    addEventListenerSpy.mockRestore()
  })

  it('omits options when payload options is empty', () => {
    const addEventListenerSpy = vi.spyOn(HTMLButtonElement.prototype, 'addEventListener')
    const handler = vi.fn()
    const a = Object.assign(action((e: Event) => handler(e)), { __id: 'home.click' } as const)
    register({ click: a })
    const el = document.createElement('button')
    el.setAttribute('data-state-on-click', JSON.stringify({ id: 'home.click', args: [], options: {} }))
    wireElement(el)
    expect(addEventListenerSpy).toHaveBeenCalledWith('click', expect.any(Function))
    addEventListenerSpy.mockRestore()
  })

  it('skips invalid JSON', () => {
    const el = document.createElement('button')
    el.setAttribute('data-state-on-click', 'not json')
    wireElement(el)
    expect(() => el.dispatchEvent(new Event('click'))).not.toThrow()
  })

  it('skips non-object JSON', () => {
    const el = document.createElement('button')
    el.setAttribute('data-state-on-click', '"string"')
    wireElement(el)
    expect(() => el.dispatchEvent(new Event('click'))).not.toThrow()
  })

  it('skips when id is not a string', () => {
    const el = document.createElement('button')
    el.setAttribute('data-state-on-click', JSON.stringify({ id: 123, args: [] }))
    wireElement(el)
    expect(() => el.dispatchEvent(new Event('click'))).not.toThrow()
  })

  it('skips when action is not found', () => {
    const el = document.createElement('button')
    el.setAttribute('data-state-on-click', JSON.stringify({ id: 'nonexistent', args: [] }))
    wireElement(el)
    expect(() => el.dispatchEvent(new Event('click'))).not.toThrow()
  })

  it('skips when source is a signal (wrong kind)', () => {
    const s = Object.assign(signal(0), { __id: 'home.num' } as const)
    register({ num: s })
    const el = document.createElement('button')
    el.setAttribute('data-state-on-click', JSON.stringify({ id: 'home.num', args: [] }))
    wireElement(el)
    expect(() => el.dispatchEvent(new Event('click'))).not.toThrow()
  })

  it('skips when the event name is empty', () => {
    const a = Object.assign(action(() => { }), { __id: 'home.f' } as const)
    register({ f: a })
    const el = document.createElement('button')
    el.setAttribute('data-state-on-', JSON.stringify({ id: 'home.f', args: [] }))
    expect(() => wireElement(el)).not.toThrow()
  })

  it('fires the CURRENT action, not the one captured at wire time (HMR support)', () => {
    const first = vi.fn()
    const second = vi.fn()
    const action1 = Object.assign(action((e: Event) => first(e)), { __id: 'home.click' } as const)
    const action2 = Object.assign(action((e: Event) => second(e)), { __id: 'home.click' } as const)
    register({ click: action1 })
    const el = document.createElement('button')
    el.setAttribute('data-state-on-click', JSON.stringify({ id: 'home.click', args: [] }))
    wireElement(el)
    register({ click: action2 })
    el.dispatchEvent(new Event('click'))
    expect(first).not.toHaveBeenCalled()
    expect(second).toHaveBeenCalledTimes(1)
  })

  it('skips when the event attribute value is empty', () => {
    const el = document.createElement('button')
    el.setAttribute('data-state-on-click', '')
    expect(() => wireElement(el)).not.toThrow()
    expect(() => el.dispatchEvent(new Event('click'))).not.toThrow()
  })
})

describe('wireElement — wiring marker', () => {
  it('marks the element with data-state-wired', () => {
    const el = document.createElement('div')
    wireElement(el)
    expect(el.hasAttribute('data-state-wired')).toBe(true)
  })

  it('is idempotent', () => {
    const handler = vi.fn()
    const a = Object.assign(action((e: Event) => handler(e)), { __id: 'home.click' } as const)
    register({ click: a })
    const el = document.createElement('button')
    el.setAttribute('data-state-on-click', JSON.stringify({ id: 'home.click', args: [] }))
    wireElement(el)
    wireElement(el)
    el.dispatchEvent(new Event('click'))
    expect(handler).toHaveBeenCalledTimes(1)
  })
})

describe('wireElement — combined', () => {
  it('wires text + attribute + on together', () => {
    const num = Object.assign(signal(0), { __id: 'home.num' } as const)
    const isPos = Object.assign(signal(false), { __id: 'home.isPos' } as const)
    const clickHandler = vi.fn()
    const clickAction = Object.assign(action(clickHandler), { __id: 'home.click' } as const)
    register({ num, isPos, click: clickAction })
    const el = document.createElement('button')
    el.setAttribute('data-state-text', 'home.num')
    el.setAttribute('data-state-attribute', JSON.stringify({ condition: 'home.isPos', name: 'class', value: 'positive' }))
    el.setAttribute('data-state-on-click', JSON.stringify({ id: 'home.click', args: [] }))
    wireElement(el)
    expect(el.textContent).toBe('0')
    expect(el.getAttribute('class')).toBeNull()
    num.set(5)
    expect(el.textContent).toBe('5')
    isPos.set(true)
    expect(el.getAttribute('class')).toBe('positive')
    el.dispatchEvent(new Event('click'))
    expect(clickHandler).toHaveBeenCalledTimes(1)
  })
})

describe('wireElement — data-state-set-*', () => {
  it('sets a signal from a data-state-set-<id> attribute', () => {
    const name = Object.assign(signal(''), { __id: 'home.name' } as const)
    register({ name })
    const el = document.createElement('div')
    el.setAttribute('data-state-set-home.name', JSON.stringify('Alice'))
    wireElement(el)
    expect(name.get()).toBe('Alice')
  })

  it('handles multiple set signals on one element', () => {
    const a = Object.assign(signal(''), { __id: 'home.a' } as const)
    const b = Object.assign(signal(0), { __id: 'home.b' } as const)
    register({ a, b })
    const el = document.createElement('div')
    el.setAttribute('data-state-set-home.a', JSON.stringify('hello'))
    el.setAttribute('data-state-set-home.b', JSON.stringify(42))
    wireElement(el)
    expect(a.get()).toBe('hello')
    expect(b.get()).toBe(42)
  })

  it('runs wireSet before wireText — text uses the set value on first render', () => {
    const name = Object.assign(signal(''), { __id: 'home.name' } as const)
    register({ name })
    const el = document.createElement('div')
    el.setAttribute('data-state-set-home.name', JSON.stringify('Alice'))
    el.setAttribute('data-state-text', 'home.name')
    wireElement(el)
    expect(el.textContent).toBe('Alice')
  })

  it('skips invalid JSON value', () => {
    const name = Object.assign(signal('keep'), { __id: 'home.name' } as const)
    register({ name })
    const el = document.createElement('div')
    el.setAttribute('data-state-set-home.name', 'not json')
    expect(() => wireElement(el)).not.toThrow()
    expect(name.get()).toBe('keep')
  })

  it('skips when the signal id is not found', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-set-nonexistent', JSON.stringify('x'))
    expect(() => wireElement(el)).not.toThrow()
  })

  it('skips when the source is not a signal (computed)', () => {
    const c = Object.assign(computed(() => 'x'), { __id: 'home.c' } as const)
    register({ c })
    const el = document.createElement('div')
    el.setAttribute('data-state-set-home.c', JSON.stringify('y'))
    expect(() => wireElement(el)).not.toThrow()
  })

  it('skips when the source is an action', () => {
    const a = Object.assign(action(() => { }), { __id: 'home.fn' } as const)
    register({ fn: a })
    const el = document.createElement('div')
    el.setAttribute('data-state-set-home.fn', JSON.stringify('x'))
    expect(() => wireElement(el)).not.toThrow()
  })

  it('skips empty signal id suffix (data-state-set- with nothing after)', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-set-', JSON.stringify('x'))
    expect(() => wireElement(el)).not.toThrow()
  })

  it('skips empty attribute value', () => {
    const name = Object.assign(signal('keep'), { __id: 'home.name' } as const)
    register({ name })
    const el = document.createElement('div')
    el.setAttribute('data-state-set-home.name', '')
    expect(() => wireElement(el)).not.toThrow()
    expect(name.get()).toBe('keep')
  })
})

describe('wireElement — data-state-html', () => {
  it('sets innerHTML from signal value', () => {
    const html = Object.assign(signal('<b>hello</b>'), { __id: 'home.content' } as const)
    register({ content: html })
    const el = document.createElement('div')
    el.setAttribute('data-state-html', 'home.content')
    wireElement(el)
    expect(el.innerHTML).toBe('<b>hello</b>')
  })

  it('updates innerHTML when signal changes', () => {
    const html = Object.assign(signal('<b>a</b>'), { __id: 'home.content' } as const)
    register({ content: html })
    const el = document.createElement('div')
    el.setAttribute('data-state-html', 'home.content')
    wireElement(el)
    html.set('<i>b</i>')
    expect(el.innerHTML).toBe('<i>b</i>')
  })

  it('wires state attributes inside the inserted HTML', () => {
    const html = Object.assign(signal('<span data-state-text="home.msg"></span>'), { __id: 'home.content' } as const)
    const msg = Object.assign(signal('hello'), { __id: 'home.msg' } as const)
    register({ content: html, msg })
    const el = document.createElement('div')
    el.setAttribute('data-state-html', 'home.content')
    wireElement(el)
    expect(el.querySelector('span')!.textContent).toBe('hello')
  })

  it('updates nested state bindings when their signals change', () => {
    const html = Object.assign(signal('<span data-state-text="home.msg"></span>'), { __id: 'home.content' } as const)
    const msg = Object.assign(signal('a'), { __id: 'home.msg' } as const)
    register({ content: html, msg })
    const el = document.createElement('div')
    el.setAttribute('data-state-html', 'home.content')
    wireElement(el)
    msg.set('b')
    expect(el.querySelector('span')!.textContent).toBe('b')
  })

  it('coerces null and undefined to empty string', () => {
    const html = Object.assign(signal<string | null>(null), { __id: 'home.c' } as const)
    register({ c: html })
    const el = document.createElement('div')
    el.innerHTML = 'existing'
    el.setAttribute('data-state-html', 'home.c')
    wireElement(el)
    expect(el.innerHTML).toBe('')
  })

  it('skips when source is not found', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-html', 'nonexistent')
    expect(() => wireElement(el)).not.toThrow()
  })

  it('skips when source is an action', () => {
    const a = Object.assign(action(() => { }), { __id: 'home.fn' } as const)
    register({ fn: a })
    const el = document.createElement('div')
    el.setAttribute('data-state-html', 'home.fn')
    wireElement(el)
    expect(el.innerHTML).toBe('')
  })

  it('wires descendant elements that have data-state-* attributes', () => {
    const label = Object.assign(signal('from signal'), { __id: 'home.label' } as const)
    const markup = Object.assign(
      signal('<span data-state-text="home.label">placeholder</span>'),
      { __id: 'home.markup' } as const,
    )
    register({ label, markup })

    const el = document.createElement('div')
    el.setAttribute('data-state-html', 'home.markup')
    wireElement(el)

    const span = el.querySelector('span')
    expect(span?.textContent).toBe('from signal')
    expect(span?.hasAttribute('data-state-wired')).toBe(true)
  })

  it('wires descendant elements that have data-state-* attributes', () => {
    const label = Object.assign(signal('from signal'), { __id: 'home.label' } as const)
    const markup = Object.assign(
      signal('<span data-state-text="home.label">placeholder</span>'),
      { __id: 'home.markup' } as const,
    )
    register({ label, markup })

    const el = document.createElement('div')
    el.setAttribute('data-state-html', 'home.markup')
    wireElement(el)

    const span = el.querySelector('span')
    expect(span?.textContent).toBe('from signal')
    expect(span?.hasAttribute('data-state-wired')).toBe(true)
  })

  it('ignores non-state attributes before wiring data-state-* descendants', () => {
    const html = Object.assign(
      signal('<span class="muted" data-state-text="home.msg"></span>'),
      { __id: 'home.content' } as const,
    )
    const msg = Object.assign(signal('hello'), { __id: 'home.msg' } as const)
    register({ content: html, msg })
    const el = document.createElement('div')
    el.setAttribute('data-state-html', 'home.content')
    wireElement(el)
    expect(el.querySelector('span')?.textContent).toBe('hello')
  })
})
