// @vitest-environment jsdom
// src/testing/matchers/toHaveOnEvent.test.ts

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

describe('toHaveOnEvent — pass cases', () => {
  it('matches with action shorthand (ActionRef directly)', () => {
    const el = makeEl('button', { 'data-state-on-click': JSON.stringify({ id: 'home.save', beArgs: {} }) })
    expect(el).toHaveOnEvent('click', action('home.save'))
  })

  it('matches with payload form (action as id)', () => {
    const el = makeEl('button', { 'data-state-on-click': JSON.stringify({ id: 'home.save', beArgs: {} }) })
    expect(el).toHaveOnEvent('click', { id: action('home.save') })
  })

  it('matches with partial payload (id only, ignores beArgs)', () => {
    const el = makeEl('button', { 'data-state-on-click': JSON.stringify({ id: 'home.save', beArgs: { x: 1 } }) })
    expect(el).toHaveOnEvent('click', { id: action('home.save') })
  })

  it('matches with full payload including beArgs', () => {
    const el = makeEl('button', {
      'data-state-on-click': JSON.stringify({
        id: 'home.move',
        beArgs: { way: 'up' },
      }),
    })
    expect(el).toHaveOnEvent('click', {
      id: action('home.move'),
      beArgs: { way: 'up' },
    })
  })

  it('matches with options field', () => {
    const el = makeEl('button', {
      'data-state-on-click': JSON.stringify({
        id: 'home.click',
        beArgs: {},
        options: { capture: true },
      }),
    })
    expect(el).toHaveOnEvent('click', {
      id: action('home.click'),
      options: { capture: true },
    })
  })

  it('matches with feEachItem: true', () => {
    const el = makeEl('button', {
      'data-state-on-click': JSON.stringify({
        id: 'home.remove',
        beArgs: {},
        feEachItem: true,
      }),
    })
    expect(el).toHaveOnEvent('click', {
      id: action('home.remove'),
      feEachItem: true,
    })
  })

  it('matches with asymmetric matcher (objectContaining)', () => {
    // objectContaining doesn't understand StateRefs — pass raw strings inside
    // the objectContaining payload to test the matcher delegation.
    const el = makeEl('button', {
      'data-state-on-click': JSON.stringify({ id: 'home.save', beArgs: { x: 1 }, feEachItem: true }),
    })
    expect(el).toHaveOnEvent('click', expect.objectContaining({
      id: 'home.save',
      feEachItem: true,
    }))
  })
})

describe('toHaveOnEvent — fail cases', () => {
  it('fails when the attribute is absent', () => {
    const el = makeEl('button')
    expect(() => expect(el).toHaveOnEvent('click', action('home.save'))).toThrow(/data-state-on-click/)
  })

  it('fails when the id is wrong', () => {
    const el = makeEl('button', { 'data-state-on-click': JSON.stringify({ id: 'home.save', beArgs: {} }) })
    expect(() => expect(el).toHaveOnEvent('click', action('home.wrong'))).toThrow(/onEvent/)
  })

  it('fails when beArgs mismatches', () => {
    const el = makeEl('button', {
      'data-state-on-click': JSON.stringify({ id: 'home.move', beArgs: { way: 'up' } }),
    })
    expect(() => expect(el).toHaveOnEvent('click', {
      id: action('home.move'),
      beArgs: { way: 'down' },
    })).toThrow(/onEvent/)
  })

  it('fails when the event name differs from what was wired', () => {
    const el = makeEl('button', { 'data-state-on-click': JSON.stringify({ id: 'home.save', beArgs: {} }) })
    expect(() => expect(el).toHaveOnEvent('submit', action('home.save'))).toThrow(/data-state-on-submit/)
  })
})

describe('toHaveOnEvent — negated assertions', () => {
  it('.not.toHaveOnEvent with wrong id passes', () => {
    const el = makeEl('button', { 'data-state-on-click': JSON.stringify({ id: 'home.save', beArgs: {} }) })
    expect(el).not.toHaveOnEvent('click', action('home.wrong'))
  })

  it('.not.toHaveOnEvent with missing attribute passes', () => {
    const el = makeEl('button')
    expect(el).not.toHaveOnEvent('click', action('home.save'))
  })

  it('.not.toHaveOnEvent with matching id fails (throws)', () => {
    const el = makeEl('button', { 'data-state-on-click': JSON.stringify({ id: 'home.save', beArgs: {} }) })
    expect(() => expect(el).not.toHaveOnEvent('click', action('home.save'))).toThrow(/NOT to have onEvent/)
  })
})

describe('toHaveOnEvent — type safety', () => {
  it('rejects raw string id at compile time', () => {
    const el = makeEl('button', { 'data-state-on-click': JSON.stringify({ id: 'home.save', beArgs: {} }) })
    // @ts-expect-error — string not assignable to ActionRef | OnEventPayloadExpected | AsymmetricMatcher
    expect(() => expect(el).toHaveOnEvent('click', 'home.save')).toThrow()
  })
})
