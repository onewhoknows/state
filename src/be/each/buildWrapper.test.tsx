/** @jsxImportSource hono/jsx */
// src/be/each/buildWrapper.test.tsx

import { describe, it, expect } from 'vitest'
import { buildWrapper } from './buildWrapper.tsx'

describe('buildWrapper — default wrapper', () => {
  it('creates a <div> when wrapper is undefined', () => {
    const template = <template data-each-template="" />
    const vnode = buildWrapper(undefined, 'test.list', 'id', [<div />], template) as any
    expect(vnode.tag).toBe('div')
  })

  it('sets data-state-each and data-state-key on the default wrapper', () => {
    const template = <template data-each-template="" />
    const vnode = buildWrapper(undefined, 'test.list', 'id', [<div />], template) as any
    expect(vnode.props['data-state-each']).toBe('test.list')
    expect(vnode.props['data-state-key']).toBe('id')
  })

  it('combines each items + template as children', () => {
    const eachItem1 = <div />
    const eachItem2 = <span />
    const template = <template data-each-template="" />
    const vnode = buildWrapper(undefined, 'test.list', 'id', [eachItem1, eachItem2], template) as any
    expect(vnode.children).toHaveLength(3)
    expect(vnode.children[0]).toBe(eachItem1)
    expect(vnode.children[1]).toBe(eachItem2)
    expect(vnode.children[2]).toBe(template)
  })
})

describe('buildWrapper — user wrapper', () => {
  it('uses the user-provided wrapper element', () => {
    const template = <template data-each-template="" />
    const wrapper = <ul id="my-list" class="list-class" />
    const vnode = buildWrapper(wrapper, 'test.list', 'id', [], template) as any
    expect(vnode.tag).toBe('ul')
    expect(vnode.props['id']).toBe('my-list')
    expect(vnode.props['class']).toBe('list-class')
    expect(vnode.props['data-state-each']).toBe('test.list')
    expect(vnode.props['data-state-key']).toBe('id')
  })

  it('preserves existing children of the user wrapper', () => {
    const template = <template data-each-template="" />
    const wrapper = <ul><li class="header">Header</li></ul>
    const eachItem = <li class="item" />
    const vnode = buildWrapper(wrapper, 'test.list', 'id', [eachItem], template) as any
    expect(vnode.children).toHaveLength(3)
    expect(vnode.children[0].props['class']).toBe('header')
    expect(vnode.children[1]).toBe(eachItem)
  })

  it('handles user wrapper with no existing children', () => {
    const template = <template data-each-template="" />
    const wrapper = <ul />
    const child = <li />
    const vnode = buildWrapper(wrapper, 'test.list', 'id', [child], template) as any
    expect(vnode.children).toHaveLength(2)
    expect(vnode.children[0]).toBe(child)
    expect(vnode.children[1]).toBe(template)
  })

  it('handles user wrapper with non-array children (defensive)', () => {
    const template = <template data-each-template="" />
    const fakeWrapper = {
      tag: 'ul',
      props: {},
      children: undefined,
      key: undefined,
      isEscaped: true,
    }
    const child = <li />
    const vnode = buildWrapper(fakeWrapper as any, 'test.list', 'id', [child], template) as any
    expect(vnode.children).toHaveLength(2)
    expect(vnode.children[0]).toBe(child)
    expect(vnode.children[1]).toBe(template)
  })
})

describe('buildWrapper — errors', () => {
  it('throws when wrapper is a fragment', () => {
    const template = <template data-each-template="" />
    expect(() => buildWrapper(<><div /></>, 'test.list', 'id', [], template))
      .toThrow(/wrapper must be an element/)
  })

  it('throws when wrapper is a string', () => {
    const template = <template data-each-template="" />
    expect(() => buildWrapper('text' as any, 'test.list', 'id', [], template))
      .toThrow(/wrapper must be an element/)
  })

  it('throws when wrapper is a number', () => {
    const template = <template data-each-template="" />
    expect(() => buildWrapper(42 as any, 'test.list', 'id', [], template))
      .toThrow(/wrapper must be an element/)
  })

  it('throws when wrapper is null', () => {
    const template = <template data-each-template="" />
    expect(() => buildWrapper(null as any, 'test.list', 'id', [], template))
      .toThrow(/wrapper must be an element/)
  })
})
