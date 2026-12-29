// @vitest-environment jsdom
// src/testing/matchers/toHaveOnChange.test.ts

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

describe('toHaveOnChange — pass cases', () => {
  it('matches with action shorthand (ActionRef directly)', () => {
    const el = makeEl('div', { 'data-state-on-change': JSON.stringify({ id: 'calc.title' }) })
    expect(el).toHaveOnChange(action('calc.title'))
  })

  it('matches with payload form (action as id)', () => {
    const el = makeEl('div', { 'data-state-on-change': JSON.stringify({ id: 'calc.title' }) })
    expect(el).toHaveOnChange({ id: action('calc.title') })
  })

  it('matches with beArgs specified', () => {
    const el = makeEl('div', {
      'data-state-on-change': JSON.stringify({
        id: 'calc.log',
        beArgs: { prefix: 'Total:' },
      }),
    })
    expect(el).toHaveOnChange({
      id: action('calc.log'),
      beArgs: { prefix: 'Total:' },
    })
  })

  it('matches with feEachItem: true', () => {
    const el = makeEl('div', {
      'data-state-on-change': JSON.stringify({
        id: 'row.log',
        beArgs: {},
        feEachItem: true,
      }),
    })
    expect(el).toHaveOnChange({
      id: action('row.log'),
      feEachItem: true,
    })
  })

  it('matches with partial object (ignores extra keys)', () => {
    const el = makeEl('div', {
      'data-state-on-change': JSON.stringify({
        id: 'calc.log',
        beArgs: { prefix: 'Total:' },
      }),
    })
    expect(el).toHaveOnChange({ id: action('calc.log') })
  })

  it('matches with asymmetric matcher', () => {
    const el = makeEl('div', {
      'data-state-on-change': JSON.stringify({ id: 'calc.log', feEachItem: true }),
    })
    expect(el).toHaveOnChange(expect.objectContaining({ id: 'calc.log' }))
  })
})

describe('toHaveOnChange — fail cases', () => {
  it('fails when the attribute is absent', () => {
    const el = makeEl('div')
    expect(() => expect(el).toHaveOnChange(action('calc.title'))).toThrow(/data-state-on-change/)
  })

  it('fails when the id is wrong', () => {
    const el = makeEl('div', { 'data-state-on-change': JSON.stringify({ id: 'calc.title' }) })
    expect(() => expect(el).toHaveOnChange(action('calc.other'))).toThrow(/onChange/)
  })

  it('fails when beArgs mismatches', () => {
    const el = makeEl('div', {
      'data-state-on-change': JSON.stringify({ id: 'calc.log', beArgs: { prefix: 'Total:' } }),
    })
    expect(() => expect(el).toHaveOnChange({
      id: action('calc.log'),
      beArgs: { prefix: 'Wrong:' },
    })).toThrow(/onChange/)
  })
})

describe('toHaveOnChange — negated assertions', () => {
  it('.not.toHaveOnChange with wrong id passes', () => {
    const el = makeEl('div', { 'data-state-on-change': JSON.stringify({ id: 'calc.title' }) })
    expect(el).not.toHaveOnChange(action('calc.wrong'))
  })

  it('.not.toHaveOnChange with missing attribute passes', () => {
    const el = makeEl('div')
    expect(el).not.toHaveOnChange(action('calc.title'))
  })

  it('.not.toHaveOnChange with matching id fails', () => {
    const el = makeEl('div', { 'data-state-on-change': JSON.stringify({ id: 'calc.title' }) })
    expect(() => expect(el).not.toHaveOnChange(action('calc.title'))).toThrow(/NOT to have onChange/)
  })
})

describe('toHaveOnChange — type safety', () => {
  it('rejects raw string id at compile time', () => {
    const el = makeEl('div', { 'data-state-on-change': JSON.stringify({ id: 'calc.title' }) })
    // @ts-expect-error — string not assignable to ActionRef | OnChangePayloadExpected | AsymmetricMatcher
    expect(() => expect(el).toHaveOnChange('calc.title')).toThrow()
  })
})
