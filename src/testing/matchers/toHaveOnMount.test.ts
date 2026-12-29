// @vitest-environment jsdom
// src/testing/matchers/toHaveOnMount.test.ts

import { describe, it, expect } from 'vitest'
import '../vitest.ts'
import type { ActionRef } from '../../types.ts'

function makeEl(tag: string, props: Record<string, string> = {}): Element {
  const el = document.createElement(tag)
  for (const [k, v] of Object.entries(props)) el.setAttribute(k, v)
  return el
}

function action(id: string): ActionRef {
  return Object.assign(() => { }, { __kind: 'action' as const, __id: id })
}

describe('toHaveOnMount — pass cases', () => {
  it('matches with action shorthand (ActionRef directly)', () => {
    const el = makeEl('div', { 'data-state-on-mount': JSON.stringify({ id: 'home.install', beArgs: {} }) })
    expect(el).toHaveOnMount(action('home.install'))
  })

  it('matches with payload form (action as id)', () => {
    const el = makeEl('div', { 'data-state-on-mount': JSON.stringify({ id: 'home.install', beArgs: {} }) })
    expect(el).toHaveOnMount({ id: action('home.install') })
  })

  it('matches with beArgs specified', () => {
    const el = makeEl('div', {
      'data-state-on-mount': JSON.stringify({
        id: 'home.install',
        beArgs: { greeting: 'hello' },
      }),
    })
    expect(el).toHaveOnMount({
      id: action('home.install'),
      beArgs: { greeting: 'hello' },
    })
  })

  it('matches with feEachItem: true', () => {
    const el = makeEl('div', {
      'data-state-on-mount': JSON.stringify({
        id: 'row.install',
        beArgs: {},
        feEachItem: true,
      }),
    })
    expect(el).toHaveOnMount({
      id: action('row.install'),
      feEachItem: true,
    })
  })

  it('matches with partial object (ignores extra keys)', () => {
    const el = makeEl('div', {
      'data-state-on-mount': JSON.stringify({
        id: 'home.install',
        beArgs: { greeting: 'hello' },
      }),
    })
    expect(el).toHaveOnMount({ id: action('home.install') })
  })

  it('matches with asymmetric matcher', () => {
    const el = makeEl('div', {
      'data-state-on-mount': JSON.stringify({ id: 'home.install', beArgs: {}, feEachItem: true }),
    })
    expect(el).toHaveOnMount(expect.objectContaining({ id: 'home.install' }))
  })
})

describe('toHaveOnMount — fail cases', () => {
  it('fails when the attribute is absent', () => {
    const el = makeEl('div')
    expect(() => expect(el).toHaveOnMount(action('home.install'))).toThrow(/data-state-on-mount/)
  })

  it('fails when the id is wrong', () => {
    const el = makeEl('div', { 'data-state-on-mount': JSON.stringify({ id: 'home.install', beArgs: {} }) })
    expect(() => expect(el).toHaveOnMount(action('home.other'))).toThrow(/onMount/)
  })

  it('fails when beArgs mismatches', () => {
    const el = makeEl('div', {
      'data-state-on-mount': JSON.stringify({ id: 'home.install', beArgs: { greeting: 'hello' } }),
    })
    expect(() => expect(el).toHaveOnMount({
      id: action('home.install'),
      beArgs: { greeting: 'wrong' },
    })).toThrow(/onMount/)
  })
})

describe('toHaveOnMount — negated assertions', () => {
  it('.not.toHaveOnMount with wrong id passes', () => {
    const el = makeEl('div', { 'data-state-on-mount': JSON.stringify({ id: 'home.install', beArgs: {} }) })
    expect(el).not.toHaveOnMount(action('home.other'))
  })

  it('.not.toHaveOnMount with missing attribute passes', () => {
    const el = makeEl('div')
    expect(el).not.toHaveOnMount(action('home.install'))
  })

  it('.not.toHaveOnMount with matching id fails', () => {
    const el = makeEl('div', { 'data-state-on-mount': JSON.stringify({ id: 'home.install', beArgs: {} }) })
    expect(() => expect(el).not.toHaveOnMount(action('home.install'))).toThrow(/NOT to have onMount/)
  })
})

describe('toHaveOnMount — type safety', () => {
  it('rejects raw string id at compile time', () => {
    const el = makeEl('div', { 'data-state-on-mount': JSON.stringify({ id: 'home.install', beArgs: {} }) })
    // @ts-expect-error — string not assignable to ActionRef | OnMountPayloadExpected | AsymmetricMatcher
    expect(() => expect(el).toHaveOnMount('home.install')).toThrow()
  })
})
