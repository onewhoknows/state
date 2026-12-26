// @vitest-environment jsdom

// src/runtime/wireHtml.test.ts

import { wireHtml } from './wireHtml.ts'
import { arr } from '../../fe/arr/arr.ts'
import { obj } from '../../fe/obj/obj.ts'
import { signal } from '../../fe/signal.ts'
import { computed } from '../../fe/computed.ts'
import { register, clearRegistry } from '../registry.ts'
import { eventListener } from '../../fe/eventListener.ts'
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { getSubscribers, subscriberCount } from '../../fe/subscribers/getSubscribers.ts'


beforeEach(() => {
  clearRegistry()
  document.body.innerHTML = ''
})

describe('wireHtml', () => {
  it('sets innerHTML from signal value', () => {
    const html = Object.assign(signal('<b>hello</b>'), { __id: 'home.content' } as const)
    register({ content: html })
    const el = document.createElement('div')
    el.setAttribute('data-state-html', 'home.content')
    wireHtml(el)
    expect(el.innerHTML).toBe('<b>hello</b>')
  })

  it('updates innerHTML when signal changes', () => {
    const html = Object.assign(signal('<b>a</b>'), { __id: 'home.content' } as const)
    register({ content: html })
    const el = document.createElement('div')
    el.setAttribute('data-state-html', 'home.content')
    wireHtml(el)
    html.set('<i>b</i>')
    expect(el.innerHTML).toBe('<i>b</i>')
  })

  it('wires state attributes inside the inserted HTML', () => {
    const html = Object.assign(signal('<span data-state-text="home.msg"></span>'), { __id: 'home.content' } as const)
    const msg = Object.assign(signal('hello'), { __id: 'home.msg' } as const)
    register({ content: html, msg })
    const el = document.createElement('div')
    el.setAttribute('data-state-html', 'home.content')
    wireHtml(el)
    expect(el.querySelector('span')!.textContent).toBe('hello')
  })

  it('updates nested state bindings when their signals change', () => {
    const html = Object.assign(signal('<span data-state-text="home.msg"></span>'), { __id: 'home.content' } as const)
    const msg = Object.assign(signal('a'), { __id: 'home.msg' } as const)
    register({ content: html, msg })
    const el = document.createElement('div')
    el.setAttribute('data-state-html', 'home.content')
    wireHtml(el)
    msg.set('b')
    expect(el.querySelector('span')!.textContent).toBe('b')
  })

  it('coerces null and undefined to empty string', () => {
    const html = Object.assign(signal<string | null>(null), { __id: 'home.c' } as const)
    register({ c: html })
    const el = document.createElement('div')
    el.innerHTML = 'existing'
    el.setAttribute('data-state-html', 'home.c')
    wireHtml(el)
    expect(el.innerHTML).toBe('')
  })

  it('skips when source is not found', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-html', 'nonexistent')
    expect(() => wireHtml(el)).not.toThrow()
  })

  it('skips when source is an action', () => {
    const a = Object.assign(eventListener(() => { }), { __id: 'home.fn' } as const)
    register({ fn: a })
    const el = document.createElement('div')
    el.setAttribute('data-state-html', 'home.fn')
    wireHtml(el)
    expect(el.innerHTML).toBe('')
  })

  it('ignores descendants whose attributes do not start with data-state-', () => {
    const html = Object.assign(
      signal('<span class="foo" id="bar">hello</span>'),
      { __id: 'home.content' } as const,
    )
    register({ content: html })
    const el = document.createElement('div')
    el.setAttribute('data-state-html', 'home.content')
    wireHtml(el)

    // The span has `class` and `id` — `hasStateAttribute` iterates both,
    // neither starts with `data-state-`, loop finishes, returns false,
    // wireElement is NOT called → nothing about the span is modified
    expect(el.querySelector('span')!.className).toBe('foo')
    expect(el.querySelector('span')!.id).toBe('bar')
  })
})

describe('wireHtml — WeakRef self-unsubscribe', () => {
  it('self-unsubscribes when el is GC\'d', () => {
    const html = signal('<b>initial</b>')
    Object.assign(html, { __id: 'home.html' })
    register({ html })

    const el = document.createElement('div')
    el.setAttribute('data-state-html', 'home.html')
    wireHtml(el)

    expect(subscriberCount(html)).toBe(1)
    const spy = vi.spyOn(WeakRef.prototype, 'deref').mockImplementation(() => undefined)
    try {
      html.set('<b>updated</b>')
    } finally {
      spy.mockRestore()
    }

    expect(subscriberCount(html)).toBe(0)
  })
})

describe('wireHtml — source kinds', () => {
  it('wires innerHTML to a computed', () => {
    const src = signal('a')
    const comp = Object.assign(computed(() => `<b>${src.get()}</b>`), { __id: 'home.h' } as const)
    register({ h: comp })

    const el = document.createElement('div')
    el.setAttribute('data-state-html', 'home.h')
    wireHtml(el)

    expect(el.innerHTML).toBe('<b>a</b>')
    src.set('z')
    expect(el.innerHTML).toBe('<b>z</b>')
  })

  it('wires innerHTML to a propSignal', () => {
    const o = obj({ content: '<b>hi</b>' })
    Object.assign(o, { __id: 'home.form' })
    register({ form: o })

    const el = document.createElement('div')
    el.setAttribute('data-state-html', 'home.form.content')
    wireHtml(el)

    expect(el.innerHTML).toBe('<b>hi</b>')
    o.setProp('content', '<i>bye</i>')
    expect(el.innerHTML).toBe('<i>bye</i>')
  })

  it('rejects an array signal source (wrong kind)', () => {
    const a = arr<string>(['<b>x</b>'])
    Object.assign(a, { __id: 'home.items' })
    register({ items: a })

    const el = document.createElement('div')
    el.setAttribute('data-state-html', 'home.items')
    wireHtml(el)

    expect(el.innerHTML).toBe('')
  })

  it('rejects an object signal source (wrong kind)', () => {
    const o = obj({ x: '<b>x</b>' })
    Object.assign(o, { __id: 'home.form' })
    register({ form: o })

    const el = document.createElement('div')
    el.setAttribute('data-state-html', 'home.form')
    wireHtml(el)

    expect(el.innerHTML).toBe('')
  })
})
