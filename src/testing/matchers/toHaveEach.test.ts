// @vitest-environment jsdom
// src/testing/matchers/toHaveEach.test.ts
//
// Covers both `each`-family matchers:
//   - toHaveEach         (data-state-each + data-state-key)
//   - toHaveEachTemplate (<template data-each-template> descendant)

import { describe, it, expect } from 'vitest'
import '../vitest.ts'
import type { StateRef } from '../../types.ts'

function makeEl(tag: string, props: Record<string, string> = {}, children: Element[] = []): Element {
  const el = document.createElement(tag)
  for (const [k, v] of Object.entries(props)) el.setAttribute(k, v)
  for (const c of children) el.appendChild(c)
  return el
}

function state(id: string): StateRef {
  return { __id: id }
}

// ─── toHaveEach ──────────────────────────────────────────────────────

describe('toHaveEach — pass cases', () => {
  it('matches full { list, key }', () => {
    const el = makeEl('ul', {
      'data-state-each': 'calculator.calculations',
      'data-state-key': 'id',
    })
    expect(el).toHaveEach({ list: state('calculator.calculations'), key: 'id' })
  })

  it('matches a different key field name', () => {
    const el = makeEl('ul', {
      'data-state-each': 'home.rows',
      'data-state-key': 'uuid',
    })
    expect(el).toHaveEach({ list: state('home.rows'), key: 'uuid' })
  })

  it('matches with asymmetric matcher on list', () => {
    const el = makeEl('ul', {
      'data-state-each': 'calculator.calculations',
      'data-state-key': 'id',
    })
    expect(el).toHaveEach(expect.objectContaining({
      list: expect.stringContaining('calc'),
    }))
  })
})

describe('toHaveEach — fail cases', () => {
  it('fails when data-state-each is absent', () => {
    const el = makeEl('ul', { 'data-state-key': 'id' })
    expect(() => expect(el).toHaveEach({ list: state('x'), key: 'id' }))
      .toThrow(/data-state-each and data-state-key/)
  })

  it('fails when data-state-key is absent', () => {
    const el = makeEl('ul', { 'data-state-each': 'x' })
    expect(() => expect(el).toHaveEach({ list: state('x'), key: 'id' }))
      .toThrow(/data-state-each and data-state-key/)
  })

  it('fails when list mismatches', () => {
    const el = makeEl('ul', {
      'data-state-each': 'calculator.calculations',
      'data-state-key': 'id',
    })
    expect(() => expect(el).toHaveEach({ list: state('other.list'), key: 'id' }))
      .toThrow(/each config/)
  })

  it('fails when key mismatches', () => {
    const el = makeEl('ul', {
      'data-state-each': 'calculator.calculations',
      'data-state-key': 'id',
    })
    expect(() => expect(el).toHaveEach({ list: state('calculator.calculations'), key: 'uuid' }))
      .toThrow(/each config/)
  })
})

describe('toHaveEach — negated assertions', () => {
  it('.not.toHaveEach with wrong list passes', () => {
    const el = makeEl('ul', {
      'data-state-each': 'calculator.calculations',
      'data-state-key': 'id',
    })
    expect(el).not.toHaveEach({ list: state('other.list'), key: 'id' })
  })

  it('.not.toHaveEach with missing attributes passes', () => {
    const el = makeEl('ul')
    expect(el).not.toHaveEach({ list: state('calculator.calculations'), key: 'id' })
  })

  it('.not.toHaveEach with matching config fails', () => {
    const el = makeEl('ul', {
      'data-state-each': 'calculator.calculations',
      'data-state-key': 'id',
    })
    expect(() => expect(el).not.toHaveEach({
      list: state('calculator.calculations'),
      key: 'id',
    })).toThrow(/NOT to have each config/)
  })
})

describe('toHaveEach — type safety', () => {
  it('rejects raw string list at compile time', () => {
    const el = makeEl('ul', {
      'data-state-each': 'calculator.calculations',
      'data-state-key': 'id',
    })
    // @ts-expect-error — list must be StateRef, not string
    expect(el).toHaveEach({ list: 'calculator.calculations', key: 'id' })
  })
})

// ─── toHaveEachTemplate ──────────────────────────────────────────────

describe('toHaveEachTemplate — pass cases', () => {
  it('matches when a direct template child exists', () => {
    const template = makeEl('template', { 'data-each-template': '' })
    const el = makeEl('ul', {}, [template])
    expect(el).toHaveEachTemplate()
  })

  it('matches when a template descendant exists', () => {
    const template = makeEl('template', { 'data-each-template': '' })
    const wrapper = makeEl('div', {}, [template])
    const el = makeEl('ul', {}, [wrapper])
    expect(el).toHaveEachTemplate()
  })
})

describe('toHaveEachTemplate — fail cases', () => {
  it('fails when no template is present', () => {
    const el = makeEl('ul', {}, [makeEl('li')])
    expect(() => expect(el).toHaveEachTemplate())
      .toThrow(/template data-each-template/)
  })

  it('fails when a template exists but lacks data-each-template', () => {
    const template = makeEl('template')  // no data-each-template
    const el = makeEl('ul', {}, [template])
    expect(() => expect(el).toHaveEachTemplate())
      .toThrow(/template data-each-template/)
  })

  it('fails when a div (not template) has the attribute', () => {
    const div = makeEl('div', { 'data-each-template': '' })
    const el = makeEl('ul', {}, [div])
    expect(() => expect(el).toHaveEachTemplate())
      .toThrow(/template data-each-template/)
  })
})

describe('toHaveEachTemplate — negated assertions', () => {
  it('.not.toHaveEachTemplate passes when no template is present', () => {
    const el = makeEl('ul', {}, [makeEl('li')])
    expect(el).not.toHaveEachTemplate()
  })

  it('.not.toHaveEachTemplate fails when a template IS present', () => {
    const template = makeEl('template', { 'data-each-template': '' })
    const el = makeEl('ul', {}, [template])
    expect(() => expect(el).not.toHaveEachTemplate())
      .toThrow(/NOT to have a <template/)
  })
})
