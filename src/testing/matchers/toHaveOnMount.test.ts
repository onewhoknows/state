// @vitest-environment jsdom
// src/testing/matchers/toHaveOnMount.test.ts

import { describe, it, expect } from 'vitest'
import '../vitest.ts'
import type { ActionRef } from '../../types.ts'

function vnode(props: Record<string, unknown>): any {
  return { tag: 'div', props, children: [] }
}

function action(id: string): ActionRef {
  return Object.assign(() => { }, { __kind: 'action' as const, __id: id })
}

describe('toHaveOnMount — pass cases', () => {
  it('matches with action shorthand (ActionRef directly)', () => {
    const node = vnode({ 'data-state-on-mount': JSON.stringify({ id: 'home.install', beArgs: {} }) })
    expect(node).toHaveOnMount(action('home.install'))
  })

  it('matches with payload form (action as id)', () => {
    const node = vnode({ 'data-state-on-mount': JSON.stringify({ id: 'home.install', beArgs: {} }) })
    expect(node).toHaveOnMount({ id: action('home.install') })
  })

  it('matches with beArgs specified', () => {
    const node = vnode({
      'data-state-on-mount': JSON.stringify({
        id: 'home.install',
        beArgs: { greeting: 'hello' },
      }),
    })
    expect(node).toHaveOnMount({
      id: action('home.install'),
      beArgs: { greeting: 'hello' },
    })
  })

  it('matches with feEachItem: true', () => {
    const node = vnode({
      'data-state-on-mount': JSON.stringify({
        id: 'row.install',
        beArgs: {},
        feEachItem: true,
      }),
    })
    expect(node).toHaveOnMount({
      id: action('row.install'),
      feEachItem: true,
    })
  })

  it('matches with partial object (ignores extra keys)', () => {
    const node = vnode({
      'data-state-on-mount': JSON.stringify({
        id: 'home.install',
        beArgs: { greeting: 'hello' },
      }),
    })
    expect(node).toHaveOnMount({ id: action('home.install') })
  })

  it('matches with asymmetric matcher', () => {
    const node = vnode({
      'data-state-on-mount': JSON.stringify({ id: 'home.install', beArgs: {}, feEachItem: true }),
    })
    expect(node).toHaveOnMount(expect.objectContaining({ id: 'home.install' }))
  })
})

describe('toHaveOnMount — fail cases', () => {
  it('fails when the attribute is absent', () => {
    const node = vnode({})
    expect(() => expect(node).toHaveOnMount(action('home.install'))).toThrow(/data-state-on-mount/)
  })

  it('fails when the id is wrong', () => {
    const node = vnode({ 'data-state-on-mount': JSON.stringify({ id: 'home.install', beArgs: {} }) })
    expect(() => expect(node).toHaveOnMount(action('home.other'))).toThrow(/onMount/)
  })

  it('fails when beArgs mismatches', () => {
    const node = vnode({
      'data-state-on-mount': JSON.stringify({ id: 'home.install', beArgs: { greeting: 'hello' } }),
    })
    expect(() => expect(node).toHaveOnMount({
      id: action('home.install'),
      beArgs: { greeting: 'wrong' },
    })).toThrow(/onMount/)
  })
})

describe('toHaveOnMount — negated assertions', () => {
  it('.not.toHaveOnMount with wrong id passes', () => {
    const node = vnode({ 'data-state-on-mount': JSON.stringify({ id: 'home.install', beArgs: {} }) })
    expect(node).not.toHaveOnMount(action('home.other'))
  })

  it('.not.toHaveOnMount with matching id fails', () => {
    const node = vnode({ 'data-state-on-mount': JSON.stringify({ id: 'home.install', beArgs: {} }) })
    expect(() => expect(node).not.toHaveOnMount(action('home.install'))).toThrow(/NOT to have onMount/)
  })
})

describe('toHaveOnMount — DOM element input', () => {
  it('works with a real DOM element', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-on-mount', JSON.stringify({ id: 'home.install', beArgs: {} }))
    expect(el).toHaveOnMount(action('home.install'))
  })
})

describe('toHaveOnMount — type safety', () => {
  it('rejects raw string id at compile time', () => {
    const node = vnode({ 'data-state-on-mount': JSON.stringify({ id: 'home.install', beArgs: {} }) })
    expect(() => node.toHaveOnMount('home.install')).toThrow()
  })
})
