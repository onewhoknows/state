// @vitest-environment jsdom
// src/testing/matchers/toHaveText.test.ts

import { describe, it, expect } from 'vitest'
import '../vitest.ts'
import type { StateRef } from '../../types.ts'

function vnode(props: Record<string, unknown>): any {
  return { tag: 'span', props, children: [] }
}

function state(id: string): StateRef {
  return { __id: id }
}

describe('toHaveText — pass cases', () => {
  it('matches an exact StateRef', () => {
    const node = vnode({ 'data-state-text': 'home.sum' })
    expect(node).toHaveText(state('home.sum'))
  })

  it('matches a per-row StateRef (__each-item__ prefix)', () => {
    const node = vnode({ 'data-state-text': '__each-item__:a:name' })
    expect(node).toHaveText(state('__each-item__:a:name'))
  })

  it('matches with asymmetric matcher (stringContaining)', () => {
    const node = vnode({ 'data-state-text': 'home.sum' })
    expect(node).toHaveText(expect.stringContaining('sum'))
  })

  it('matches with asymmetric matcher (any String)', () => {
    const node = vnode({ 'data-state-text': 'anything' })
    expect(node).toHaveText(expect.any(String))
  })
})

describe('toHaveText — fail cases', () => {
  it('fails when the attribute is absent', () => {
    const node = vnode({})
    expect(() => expect(node).toHaveText(state('home.sum'))).toThrow(/data-state-text/)
  })

  it('fails when the signal id differs', () => {
    const node = vnode({ 'data-state-text': 'home.sum' })
    expect(() => expect(node).toHaveText(state('home.other'))).toThrow(/text binding/)
  })

  it('fails when the asymmetric matcher does not match', () => {
    const node = vnode({ 'data-state-text': 'home.sum' })
    expect(() => expect(node).toHaveText(expect.stringContaining('missing'))).toThrow(/text binding/)
  })
})

describe('toHaveText — negated assertions', () => {
  it('.not.toHaveText with wrong StateRef passes', () => {
    const node = vnode({ 'data-state-text': 'home.sum' })
    expect(node).not.toHaveText(state('home.other'))
  })

  it('.not.toHaveText with missing attribute passes', () => {
    const node = vnode({})
    expect(node).not.toHaveText(state('home.sum'))
  })

  it('.not.toHaveText with matching StateRef fails', () => {
    const node = vnode({ 'data-state-text': 'home.sum' })
    expect(() => expect(node).not.toHaveText(state('home.sum'))).toThrow(/NOT to have text binding/)
  })
})

describe('toHaveText — DOM element input', () => {
  it('works with a real DOM element', () => {
    const el = document.createElement('span')
    el.setAttribute('data-state-text', 'home.sum')
    expect(el).toHaveText(state('home.sum'))
  })
})

describe('toHaveText — type safety', () => {
  it('rejects raw string at compile time', () => {
    const node = vnode({ 'data-state-text': 'home.sum' })
    // @ts-expect-error — string not assignable to StateRef | AsymmetricMatcher
    expect(node).toHaveText('home.sum')
  })
})
