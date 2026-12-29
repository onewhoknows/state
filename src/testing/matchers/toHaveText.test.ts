// @vitest-environment jsdom
// src/testing/matchers/toHaveText.test.ts

import { describe, it, expect } from 'vitest'
import '../vitest.ts'
import type { StateRef } from '../../types.ts'

function makeEl(tag: string, props: Record<string, string> = {}): Element {
  const el = document.createElement(tag)
  for (const [k, v] of Object.entries(props)) el.setAttribute(k, v)
  return el
}

function state(id: string): StateRef {
  return { __id: id }
}

describe('toHaveText — pass cases', () => {
  it('matches an exact StateRef', () => {
    const el = makeEl('span', { 'data-state-text': 'home.sum' })
    expect(el).toHaveText(state('home.sum'))
  })

  it('matches a per-row StateRef (__each-item__ prefix)', () => {
    const el = makeEl('span', { 'data-state-text': '__each-item__:a:name' })
    expect(el).toHaveText(state('__each-item__:a:name'))
  })

  it('matches with asymmetric matcher (stringContaining)', () => {
    const el = makeEl('span', { 'data-state-text': 'home.sum' })
    expect(el).toHaveText(expect.stringContaining('sum'))
  })

  it('matches with asymmetric matcher (any String)', () => {
    const el = makeEl('span', { 'data-state-text': 'anything' })
    expect(el).toHaveText(expect.any(String))
  })
})

describe('toHaveText — fail cases', () => {
  it('fails when the attribute is absent', () => {
    const el = makeEl('span')
    expect(() => expect(el).toHaveText(state('home.sum'))).toThrow(/data-state-text/)
  })

  it('fails when the signal id differs', () => {
    const el = makeEl('span', { 'data-state-text': 'home.sum' })
    expect(() => expect(el).toHaveText(state('home.other'))).toThrow(/text binding/)
  })

  it('fails when the asymmetric matcher does not match', () => {
    const el = makeEl('span', { 'data-state-text': 'home.sum' })
    expect(() => expect(el).toHaveText(expect.stringContaining('missing'))).toThrow(/text binding/)
  })
})

describe('toHaveText — negated assertions', () => {
  it('.not.toHaveText with wrong StateRef passes', () => {
    const el = makeEl('span', { 'data-state-text': 'home.sum' })
    expect(el).not.toHaveText(state('home.other'))
  })

  it('.not.toHaveText with missing attribute passes', () => {
    const el = makeEl('span')
    expect(el).not.toHaveText(state('home.sum'))
  })

  it('.not.toHaveText with matching StateRef fails', () => {
    const el = makeEl('span', { 'data-state-text': 'home.sum' })
    expect(() => expect(el).not.toHaveText(state('home.sum'))).toThrow(/NOT to have text binding/)
  })
})

describe('toHaveText — type safety', () => {
  it('rejects raw string at compile time', () => {
    const el = makeEl('span', { 'data-state-text': 'home.sum' })
    // @ts-expect-error — string not assignable to StateRef | AsymmetricMatcher
    expect(el).toHaveText('home.sum')
    // (no toThrow wrapper — the string passes at runtime, only TS rejects it)
  })
})
