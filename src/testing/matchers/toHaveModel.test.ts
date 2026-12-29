// @vitest-environment jsdom
// src/testing/matchers/toHaveModel.test.ts
//
// Covers three sibling matchers that share the same getter-pattern:
//   - toHaveModel      (data-state-model)
//   - toHaveHtml       (data-state-html)
//   - toHaveAttribute  (data-state-attribute — payload matcher)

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

// ─── toHaveModel ─────────────────────────────────────────────────────

describe('toHaveModel — pass cases', () => {
  it('matches exact StateRef', () => {
    expect(makeEl('input', { 'data-state-model': 'home.num1' })).toHaveModel(state('home.num1'))
  })

  it('matches a per-row StateRef', () => {
    expect(makeEl('input', { 'data-state-model': '__each-item__:a:name' }))
      .toHaveModel(state('__each-item__:a:name'))
  })

  it('matches with asymmetric matcher', () => {
    expect(makeEl('input', { 'data-state-model': 'home.num1' }))
      .toHaveModel(expect.stringContaining('num1'))
  })
})

describe('toHaveModel — fail cases', () => {
  it('fails when the attribute is absent', () => {
    expect(() => expect(makeEl('input', {})).toHaveModel(state('home.num1')))
      .toThrow(/data-state-model/)
  })

  it('fails when the signal id differs', () => {
    expect(() => expect(makeEl('input', { 'data-state-model': 'home.num1' })).toHaveModel(state('home.other')))
      .toThrow(/model binding/)
  })
})

describe('toHaveModel — negated assertions', () => {
  it('.not.toHaveModel with wrong StateRef passes', () => {
    expect(makeEl('input', { 'data-state-model': 'home.num1' })).not.toHaveModel(state('home.other'))
  })

  it('.not.toHaveModel with matching StateRef fails', () => {
    expect(() => expect(makeEl('input', { 'data-state-model': 'home.num1' })).not.toHaveModel(state('home.num1')))
      .toThrow(/NOT to have model binding/)
  })
})

describe('toHaveModel — DOM element input', () => {
  it('works with a real DOM element', () => {
    const el = document.createElement('input')
    el.setAttribute('data-state-model', 'home.num1')
    expect(el).toHaveModel(state('home.num1'))
  })
})

describe('toHaveModel — type safety', () => {
  it('rejects raw string at compile time', () => {
    const node = makeEl('input', { 'data-state-model': 'home.num1' })
    // @ts-expect-error — string not assignable to StateRef | AsymmetricMatcher
    expect(node).toHaveModel('home.num1')
  })
})

// ─── toHaveHtml ──────────────────────────────────────────────────────

describe('toHaveHtml — pass cases', () => {
  it('matches exact StateRef', () => {
    expect(makeEl('div', { 'data-state-html': 'home.content' })).toHaveHtml(state('home.content'))
  })

  it('matches a per-row StateRef', () => {
    expect(makeEl('div', { 'data-state-html': '__each-item__:a:body' }))
      .toHaveHtml(state('__each-item__:a:body'))
  })

  it('matches with asymmetric matcher', () => {
    expect(makeEl('div', { 'data-state-html': 'home.content' }))
      .toHaveHtml(expect.stringContaining('content'))
  })
})

describe('toHaveHtml — fail cases', () => {
  it('fails when the attribute is absent', () => {
    expect(() => expect(makeEl('div', {})).toHaveHtml(state('home.content')))
      .toThrow(/data-state-html/)
  })

  it('fails when the signal id differs', () => {
    expect(() => expect(makeEl('div', { 'data-state-html': 'home.content' })).toHaveHtml(state('home.other')))
      .toThrow(/html binding/)
  })
})

describe('toHaveHtml — negated assertions', () => {
  it('.not.toHaveHtml with wrong StateRef passes', () => {
    expect(makeEl('div', { 'data-state-html': 'home.content' })).not.toHaveHtml(state('home.other'))
  })

  it('.not.toHaveHtml with matching StateRef fails', () => {
    expect(() => expect(makeEl('div', { 'data-state-html': 'home.content' })).not.toHaveHtml(state('home.content')))
      .toThrow(/NOT to have html binding/)
  })
})

describe('toHaveHtml — DOM element input', () => {
  it('works with a real DOM element', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-html', 'home.content')
    expect(el).toHaveHtml(state('home.content'))
  })
})

describe('toHaveHtml — type safety', () => {
  it('rejects raw string at compile time', () => {
    const node = makeEl('div', { 'data-state-html': 'home.content' })
    // @ts-expect-error — string not assignable to StateRef | AsymmetricMatcher
    expect(node).toHaveHtml('home.content')
  })
})

// ─── toHaveAttribute ─────────────────────────────────────────────────

describe('toHaveAttribute — pass cases', () => {
  it('matches a full static-value payload', () => {
    const node = makeEl('p', {
      'data-state-attribute': JSON.stringify({
        condition: 'home.hasCalc',
        name: 'hidden',
        value: '',
      }),
    })
    expect(node).toHaveAttribute({
      condition: state('home.hasCalc'),
      name: 'hidden',
      value: '',
    })
  })

  it('matches a partial object (condition + name)', () => {
    const node = makeEl('p', {
      'data-state-attribute': JSON.stringify({
        condition: 'home.hasCalc',
        name: 'hidden',
        value: '',
      }),
    })
    expect(node).toHaveAttribute({
      condition: state('home.hasCalc'),
      name: 'hidden',
    })
  })

  it('matches a dynamic valueSignal payload', () => {
    const node = makeEl('div', {
      'data-state-attribute': JSON.stringify({
        condition: 'home.isActive',
        name: 'title',
        valueSignal: 'home.title',
      }),
    })
    expect(node).toHaveAttribute({
      condition: state('home.isActive'),
      name: 'title',
      valueSignal: state('home.title'),
    })
  })

  it('matches with asymmetric matcher', () => {
    const node = makeEl('div', {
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
    expect(() => expect(makeEl('div', {})).toHaveAttribute({ condition: state('x'), name: 'y' }))
      .toThrow(/data-state-attribute/)
  })

  it('fails when the payload mismatches', () => {
    const node = makeEl('div', {
      'data-state-attribute': JSON.stringify({
        condition: 'home.isActive',
        name: 'class',
        value: 'active',
      }),
    })
    expect(() => expect(node).toHaveAttribute({ condition: state('home.isActive'), name: 'wrong' }))
      .toThrow(/attribute binding/)
  })

  it('fails when the condition StateRef mismatches', () => {
    const node = makeEl('div', {
      'data-state-attribute': JSON.stringify({
        condition: 'home.isActive',
        name: 'class',
        value: 'active',
      }),
    })
    expect(() => expect(node).toHaveAttribute({ condition: state('home.other'), name: 'class' }))
      .toThrow(/attribute binding/)
  })
})

describe('toHaveAttribute — negated assertions', () => {
  it('.not.toHaveAttribute with wrong payload passes', () => {
    const node = makeEl('div', {
      'data-state-attribute': JSON.stringify({ condition: 'home.x', name: 'y' }),
    })
    expect(node).not.toHaveAttribute({ condition: state('home.x'), name: 'wrong' })
  })

  it('.not.toHaveAttribute with matching payload fails', () => {
    const node = makeEl('div', {
      'data-state-attribute': JSON.stringify({ condition: 'home.x', name: 'y' }),
    })
    expect(() => expect(node).not.toHaveAttribute({ condition: state('home.x'), name: 'y' }))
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
    expect(el).toHaveAttribute({ condition: state('home.hasCalc'), name: 'hidden' })
  })
})

describe('toHaveAttribute — type safety', () => {
  it('rejects raw string condition at compile time', () => {
    const node = makeEl('p', {
      'data-state-attribute': JSON.stringify({
        condition: 'home.hasCalc',
        name: 'hidden',
        value: '',
      }),
    })
    // @ts-expect-error — condition must be StateRef, not string
    expect(node).toHaveAttribute({ condition: 'home.hasCalc', name: 'hidden' })
  })

  it('rejects raw string valueSignal at compile time', () => {
    const node = makeEl('div', {
      'data-state-attribute': JSON.stringify({
        condition: 'home.isActive',
        name: 'title',
        valueSignal: 'home.title',
      }),
    })
    expect(node).toHaveAttribute({
      condition: state('home.isActive'),
      name: 'title',
      // @ts-expect-error — valueSignal must be StateRef, not string
      valueSignal: 'home.title',
    })
  })
})
