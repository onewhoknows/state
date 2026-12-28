// @vitest-environment jsdom
// src/testing/matchers/toHaveOnChange.test.ts

import { describe, it, expect } from 'vitest'
import '../vitest.ts'
import type { ActionRef } from '../../types.ts'

function vnode(props: Record<string, unknown>): any {
  return { tag: 'div', props, children: [] }
}

function action(id: string): ActionRef {
  return Object.assign(() => { }, { __kind: 'action' as const, __id: id })
}

describe('toHaveOnChange — pass cases', () => {
  it('matches with action shorthand (ActionRef directly)', () => {
    const node = vnode({ 'data-state-on-change': JSON.stringify({ id: 'calc.title' }) })
    expect(node).toHaveOnChange(action('calc.title'))
  })

  it('matches with payload form (action as id)', () => {
    const node = vnode({ 'data-state-on-change': JSON.stringify({ id: 'calc.title' }) })
    expect(node).toHaveOnChange({ id: action('calc.title') })
  })

  it('matches with beArgs specified', () => {
    const node = vnode({
      'data-state-on-change': JSON.stringify({
        id: 'calc.log',
        beArgs: { prefix: 'Total:' },
      }),
    })
    expect(node).toHaveOnChange({
      id: action('calc.log'),
      beArgs: { prefix: 'Total:' },
    })
  })

  it('matches with feEachItem: true', () => {
    const node = vnode({
      'data-state-on-change': JSON.stringify({
        id: 'row.log',
        beArgs: {},
        feEachItem: true,
      }),
    })
    expect(node).toHaveOnChange({
      id: action('row.log'),
      feEachItem: true,
    })
  })

  it('matches with partial object (ignores extra keys)', () => {
    const node = vnode({
      'data-state-on-change': JSON.stringify({
        id: 'calc.log',
        beArgs: { prefix: 'Total:' },
      }),
    })
    expect(node).toHaveOnChange({ id: action('calc.log') })
  })

  it('matches with asymmetric matcher', () => {
    const node = vnode({
      'data-state-on-change': JSON.stringify({ id: 'calc.log', feEachItem: true }),
    })
    expect(node).toHaveOnChange(expect.objectContaining({ id: 'calc.log' }))
  })
})

describe('toHaveOnChange — fail cases', () => {
  it('fails when the attribute is absent', () => {
    const node = vnode({})
    expect(() => expect(node).toHaveOnChange(action('calc.title'))).toThrow(/data-state-on-change/)
  })

  it('fails when the id is wrong', () => {
    const node = vnode({ 'data-state-on-change': JSON.stringify({ id: 'calc.title' }) })
    expect(() => expect(node).toHaveOnChange(action('calc.other'))).toThrow(/onChange/)
  })

  it('fails when beArgs mismatches', () => {
    const node = vnode({
      'data-state-on-change': JSON.stringify({ id: 'calc.log', beArgs: { prefix: 'Total:' } }),
    })
    expect(() => expect(node).toHaveOnChange({
      id: action('calc.log'),
      beArgs: { prefix: 'Wrong:' },
    })).toThrow(/onChange/)
  })
})

describe('toHaveOnChange — negated assertions', () => {
  it('.not.toHaveOnChange with wrong id passes', () => {
    const node = vnode({ 'data-state-on-change': JSON.stringify({ id: 'calc.title' }) })
    expect(node).not.toHaveOnChange(action('calc.wrong'))
  })

  it('.not.toHaveOnChange with matching id fails', () => {
    const node = vnode({ 'data-state-on-change': JSON.stringify({ id: 'calc.title' }) })
    expect(() => expect(node).not.toHaveOnChange(action('calc.title'))).toThrow(/NOT to have onChange/)
  })
})

describe('toHaveOnChange — DOM element input', () => {
  it('works with a real DOM element', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-on-change', JSON.stringify({ id: 'calc.title' }))
    expect(el).toHaveOnChange(action('calc.title'))
  })
})

describe('toHaveOnChange — type safety', () => {
  it('rejects raw string id at compile time', () => {
    const node = vnode({ 'data-state-on-change': JSON.stringify({ id: 'calc.title' }) })
    expect(() => node.toHaveOnChange('calc.title')).toThrow()
  })
})
