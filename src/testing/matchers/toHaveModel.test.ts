// @vitest-environment jsdom
// src/testing/matchers/toHaveModel.test.ts
//
// Covers three sibling matchers that share the same getter-pattern:
//   - toHaveModel      (data-state-model)
//   - toHaveHtml       (data-state-html)
//   - toHaveAttribute  (data-state-attribute — payload matcher)

import { describe, it, expect } from 'vitest'
import '../vitest.ts'

function vnode(tag: string, props: Record<string, unknown>): any {
  return { tag, props, children: [] }
}

// ─── toHaveModel ─────────────────────────────────────────────────────

describe('toHaveModel — pass cases', () => {
  it('matches exact signal id', () => {
    expect(vnode('input', { 'data-state-model': 'home.num1' })).toHaveModel('home.num1')
  })

  it('matches a per-row signal id', () => {
    expect(vnode('input', { 'data-state-model': '__each-item__:a:name' }))
      .toHaveModel('__each-item__:a:name')
  })

  it('matches with asymmetric matcher', () => {
    expect(vnode('input', { 'data-state-model': 'home.num1' }))
      .toHaveModel(expect.stringContaining('num1'))
  })
})

describe('toHaveModel — fail cases', () => {
  it('fails when the attribute is absent', () => {
    expect(() => expect(vnode('input', {})).toHaveModel('home.num1'))
      .toThrow(/data-state-model/)
  })

  it('fails when the signal id differs', () => {
    expect(() => expect(vnode('input', { 'data-state-model': 'home.num1' })).toHaveModel('home.other'))
      .toThrow(/model binding/)
  })
})

describe('toHaveModel — negated assertions', () => {
  it('.not.toHaveModel with wrong id passes', () => {
    expect(vnode('input', { 'data-state-model': 'home.num1' })).not.toHaveModel('home.other')
  })

  it('.not.toHaveModel with matching id fails', () => {
    expect(() => expect(vnode('input', { 'data-state-model': 'home.num1' })).not.toHaveModel('home.num1'))
      .toThrow(/NOT to have model binding/)
  })
})

describe('toHaveModel — DOM element input', () => {
  it('works with a real DOM element', () => {
    const el = document.createElement('input')
    el.setAttribute('data-state-model', 'home.num1')
    expect(el).toHaveModel('home.num1')
  })
})

// ─── toHaveHtml ──────────────────────────────────────────────────────

describe('toHaveHtml — pass cases', () => {
  it('matches exact signal id', () => {
    expect(vnode('div', { 'data-state-html': 'home.content' })).toHaveHtml('home.content')
  })

  it('matches a per-row signal id', () => {
    expect(vnode('div', { 'data-state-html': '__each-item__:a:body' }))
      .toHaveHtml('__each-item__:a:body')
  })

  it('matches with asymmetric matcher', () => {
    expect(vnode('div', { 'data-state-html': 'home.content' }))
      .toHaveHtml(expect.stringContaining('content'))
  })
})

describe('toHaveHtml — fail cases', () => {
  it('fails when the attribute is absent', () => {
    expect(() => expect(vnode('div', {})).toHaveHtml('home.content'))
      .toThrow(/data-state-html/)
  })

  it('fails when the signal id differs', () => {
    expect(() => expect(vnode('div', { 'data-state-html': 'home.content' })).toHaveHtml('home.other'))
      .toThrow(/html binding/)
  })
})

describe('toHaveHtml — negated assertions', () => {
  it('.not.toHaveHtml with wrong id passes', () => {
    expect(vnode('div', { 'data-state-html': 'home.content' })).not.toHaveHtml('home.other')
  })

  it('.not.toHaveHtml with matching id fails', () => {
    expect(() => expect(vnode('div', { 'data-state-html': 'home.content' })).not.toHaveHtml('home.content'))
      .toThrow(/NOT to have html binding/)
  })
})

describe('toHaveHtml — DOM element input', () => {
  it('works with a real DOM element', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-html', 'home.content')
    expect(el).toHaveHtml('home.content')
  })
})

// ─── toHaveAttribute ─────────────────────────────────────────────────

describe('toHaveAttribute — pass cases', () => {
  it('matches a full static-value payload', () => {
    const node = vnode('p', {
      'data-state-attribute': JSON.stringify({
        condition: 'home.hasCalc',
        name: 'hidden',
        value: '',
      }),
    })
    expect(node).toHaveAttribute({
      condition: 'home.hasCalc',
      name: 'hidden',
      value: '',
    })
  })

  it('matches a partial object (condition + name)', () => {
    const node = vnode('p', {
      'data-state-attribute': JSON.stringify({
        condition: 'home.hasCalc',
        name: 'hidden',
        value: '',
      }),
    })
    expect(node).toHaveAttribute({
      condition: 'home.hasCalc',
      name: 'hidden',
    })
  })

  it('matches a dynamic valueSignal payload', () => {
    const node = vnode('div', {
      'data-state-attribute': JSON.stringify({
        condition: 'home.isActive',
        name: 'title',
        valueSignal: 'home.title',
      }),
    })
    expect(node).toHaveAttribute({
      condition: 'home.isActive',
      name: 'title',
      valueSignal: 'home.title',
    })
  })

  it('matches with asymmetric matcher', () => {
    const node = vnode('div', {
      'data-state-attribute': JSON.stringify({
        condition: 'home.isActive',
        name: 'class',
        value: 'active',
      }),
    })
    expect(node).toHaveAttribute(expect.objectContaining({ name: 'class' }))
  })
})

describe('toHaveAttribute — fail cases', () => {
  it('fails when the attribute is absent', () => {
    expect(() => expect(vnode('div', {})).toHaveAttribute({ condition: 'x', name: 'y' }))
      .toThrow(/data-state-attribute/)
  })

  it('fails when the payload mismatches', () => {
    const node = vnode('div', {
      'data-state-attribute': JSON.stringify({
        condition: 'home.isActive',
        name: 'class',
        value: 'active',
      }),
    })
    expect(() => expect(node).toHaveAttribute({ condition: 'home.isActive', name: 'wrong' }))
      .toThrow(/attribute binding/)
  })
})

describe('toHaveAttribute — negated assertions', () => {
  it('.not.toHaveAttribute with wrong payload passes', () => {
    const node = vnode('div', {
      'data-state-attribute': JSON.stringify({ condition: 'home.x', name: 'y' }),
    })
    expect(node).not.toHaveAttribute({ condition: 'home.x', name: 'wrong' })
  })

  it('.not.toHaveAttribute with matching payload fails', () => {
    const node = vnode('div', {
      'data-state-attribute': JSON.stringify({ condition: 'home.x', name: 'y' }),
    })
    expect(() => expect(node).not.toHaveAttribute({ condition: 'home.x', name: 'y' }))
      .toThrow(/NOT to have attribute binding/)
  })
})

describe('toHaveAttribute — DOM element input', () => {
  it('works with a real DOM element', () => {
    const el = document.createElement('p')
    el.setAttribute(
      'data-state-attribute',
      JSON.stringify({ condition: 'home.hasCalc', name: 'hidden', value: '' }),
    )
    expect(el).toHaveAttribute({ condition: 'home.hasCalc', name: 'hidden' })
  })
})
