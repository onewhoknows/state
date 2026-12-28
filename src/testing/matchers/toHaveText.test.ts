// @vitest-environment jsdom
// src/testing/matchers/toHaveText.test.ts

import { describe, it, expect } from 'vitest'
import '../vitest.ts'

function vnode(props: Record<string, unknown>): any {
  return { tag: 'span', props, children: [] }
}

describe('toHaveText — pass cases', () => {
  it('matches an exact signal id', () => {
    const node = vnode({ 'data-state-text': 'home.sum' })
    expect(node).toHaveText('home.sum')
  })

  it('matches a per-row signal id (__each-item__ prefix)', () => {
    const node = vnode({ 'data-state-text': '__each-item__:a:name' })
    expect(node).toHaveText('__each-item__:a:name')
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
    expect(() => expect(node).toHaveText('home.sum')).toThrow(/data-state-text/)
  })

  it('fails when the signal id differs', () => {
    const node = vnode({ 'data-state-text': 'home.sum' })
    expect(() => expect(node).toHaveText('home.other')).toThrow(/text binding/)
  })

  it('fails when the asymmetric matcher does not match', () => {
    const node = vnode({ 'data-state-text': 'home.sum' })
    expect(() => expect(node).toHaveText(expect.stringContaining('missing'))).toThrow(/text binding/)
  })
})

describe('toHaveText — negated assertions', () => {
  it('.not.toHaveText with wrong id passes', () => {
    const node = vnode({ 'data-state-text': 'home.sum' })
    expect(node).not.toHaveText('home.other')
  })

  it('.not.toHaveText with missing attribute passes', () => {
    const node = vnode({})
    expect(node).not.toHaveText('home.sum')
  })

  it('.not.toHaveText with matching id fails', () => {
    const node = vnode({ 'data-state-text': 'home.sum' })
    expect(() => expect(node).not.toHaveText('home.sum')).toThrow(/NOT to have text binding/)
  })
})

describe('toHaveText — DOM element input', () => {
  it('works with a real DOM element', () => {
    const el = document.createElement('span')
    el.setAttribute('data-state-text', 'home.sum')
    expect(el).toHaveText('home.sum')
  })
})
