// @vitest-environment jsdom
// src/testing/matchers/toHaveOnChange.test.ts

import { describe, it, expect } from 'vitest'
import '../vitest.ts'

function vnode(props: Record<string, unknown>): any {
  return { tag: 'div', props, children: [] }
}

describe('toHaveOnChange — pass cases', () => {
  it('matches with string shorthand (id only)', () => {
    const node = vnode({ 'data-state-on-change': JSON.stringify({ id: 'calc.title' }) })
    expect(node).toHaveOnChange('calc.title')
  })

  it('matches with object form', () => {
    const node = vnode({ 'data-state-on-change': JSON.stringify({ id: 'calc.title' }) })
    expect(node).toHaveOnChange({ id: 'calc.title' })
  })

  it('matches with beArgs specified', () => {
    const node = vnode({
      'data-state-on-change': JSON.stringify({
        id: 'calc.log',
        beArgs: { prefix: 'Total:' },
      }),
    })
    expect(node).toHaveOnChange({
      id: 'calc.log',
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
      id: 'row.log',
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
    expect(node).toHaveOnChange({ id: 'calc.log' })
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
    expect(() => expect(node).toHaveOnChange('calc.title')).toThrow(/data-state-on-change/)
  })

  it('fails when the id is wrong', () => {
    const node = vnode({ 'data-state-on-change': JSON.stringify({ id: 'calc.title' }) })
    expect(() => expect(node).toHaveOnChange('calc.other')).toThrow(/onChange/)
  })

  it('fails when beArgs mismatches', () => {
    const node = vnode({
      'data-state-on-change': JSON.stringify({ id: 'calc.log', beArgs: { prefix: 'Total:' } }),
    })
    expect(() => expect(node).toHaveOnChange({
      id: 'calc.log',
      beArgs: { prefix: 'Wrong:' },
    })).toThrow(/onChange/)
  })
})

describe('toHaveOnChange — negated assertions', () => {
  it('.not.toHaveOnChange with wrong id passes', () => {
    const node = vnode({ 'data-state-on-change': JSON.stringify({ id: 'calc.title' }) })
    expect(node).not.toHaveOnChange('calc.wrong')
  })

  it('.not.toHaveOnChange with matching id fails', () => {
    const node = vnode({ 'data-state-on-change': JSON.stringify({ id: 'calc.title' }) })
    expect(() => expect(node).not.toHaveOnChange('calc.title')).toThrow(/NOT to have onChange/)
  })
})

describe('toHaveOnChange — DOM element input', () => {
  it('works with a real DOM element', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-on-change', JSON.stringify({ id: 'calc.title' }))
    expect(el).toHaveOnChange('calc.title')
  })
})
