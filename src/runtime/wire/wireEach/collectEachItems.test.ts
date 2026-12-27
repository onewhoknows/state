// @vitest-environment jsdom
// src/runtime/wire/wireEach/collectEachItems.test.ts

import { describe, it, expect, beforeEach } from 'vitest'
import { collectEachItems } from './collectEachItems.ts'

beforeEach(() => {
  document.body.innerHTML = ''
})

describe('collectEachItems', () => {
  it('returns empty map when wrapper has no children', () => {
    const wrapper = document.createElement('div')
    expect(collectEachItems(wrapper).size).toBe(0)
  })

  it('groups children by data-each-item key', () => {
    const wrapper = document.createElement('div')
    const a = document.createElement('div')
    a.setAttribute('data-each-item', 'a')
    const b = document.createElement('div')
    b.setAttribute('data-each-item', 'b')
    wrapper.appendChild(a)
    wrapper.appendChild(b)

    const result = collectEachItems(wrapper)
    expect(result.size).toBe(2)
    expect(result.get('a')).toEqual([a])
    expect(result.get('b')).toEqual([b])
  })

  it('groups multiple elements under the same key (fragment children)', () => {
    const wrapper = document.createElement('div')
    const a1 = document.createElement('div')
    a1.setAttribute('data-each-item', 'a')
    const a2 = document.createElement('div')
    a2.setAttribute('data-each-item', 'a')
    wrapper.appendChild(a1)
    wrapper.appendChild(a2)

    const result = collectEachItems(wrapper)
    expect(result.get('a')).toEqual([a1, a2])
  })

  it('skips children without data-each-item', () => {
    const wrapper = document.createElement('div')
    const header = document.createElement('h1')
    wrapper.appendChild(header)
    const a = document.createElement('div')
    a.setAttribute('data-each-item', 'a')
    wrapper.appendChild(a)

    const result = collectEachItems(wrapper)
    expect(result.size).toBe(1)
    expect(result.get('a')).toEqual([a])
  })

  it('skips template children (data-each-item="__KEY__")', () => {
    const wrapper = document.createElement('div')
    const templateChild = document.createElement('div')
    templateChild.setAttribute('data-each-item', '__KEY__')
    wrapper.appendChild(templateChild)

    expect(collectEachItems(wrapper).size).toBe(0)
  })

  it('preserves document order within each key', () => {
    const wrapper = document.createElement('div')
    const a1 = document.createElement('div')
    a1.setAttribute('data-each-item', 'a')
    const b1 = document.createElement('div')
    b1.setAttribute('data-each-item', 'b')
    const a2 = document.createElement('div')
    a2.setAttribute('data-each-item', 'a')
    wrapper.appendChild(a1)
    wrapper.appendChild(b1)
    wrapper.appendChild(a2)

    const result = collectEachItems(wrapper)
    expect(result.get('a')).toEqual([a1, a2])
    expect(result.get('b')).toEqual([b1])
  })

  it('skips empty data-each-item attribute value', () => {
    const wrapper = document.createElement('div')
    const el = document.createElement('div')
    el.setAttribute('data-each-item', '')
    wrapper.appendChild(el)

    expect(collectEachItems(wrapper).size).toBe(0)
  })
})
