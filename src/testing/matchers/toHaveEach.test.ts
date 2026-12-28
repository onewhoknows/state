// @vitest-environment jsdom
// src/testing/matchers/toHaveEach.test.ts
//
// Covers both `each`-family matchers:
//   - toHaveEach         (data-state-each + data-state-key)
//   - toHaveEachTemplate (<template data-each-template> descendant)

import { describe, it, expect } from 'vitest'
import '../vitest.ts'

function vnode(
  tag: string,
  props: Record<string, unknown>,
  children: any[] = [],
): any {
  return { tag, props, children }
}

// ─── toHaveEach ──────────────────────────────────────────────────────

describe('toHaveEach — pass cases', () => {
  it('matches full { list, key }', () => {
    const node = vnode('ul', {
      'data-state-each': 'calculator.calculations',
      'data-state-key': 'id',
    })
    expect(node).toHaveEach({ list: 'calculator.calculations', key: 'id' })
  })

  it('matches a different key field name', () => {
    const node = vnode('ul', {
      'data-state-each': 'home.rows',
      'data-state-key': 'uuid',
    })
    expect(node).toHaveEach({ list: 'home.rows', key: 'uuid' })
  })

  it('matches with asymmetric matcher on list', () => {
    const node = vnode('ul', {
      'data-state-each': 'calculator.calculations',
      'data-state-key': 'id',
    })
    expect(node).toHaveEach(expect.objectContaining({
      list: expect.stringContaining('calc'),
    }))
  })
})

describe('toHaveEach — fail cases', () => {
  it('fails when data-state-each is absent', () => {
    const node = vnode('ul', { 'data-state-key': 'id' })
    expect(() => expect(node).toHaveEach({ list: 'x', key: 'id' }))
      .toThrow(/data-state-each and data-state-key/)
  })

  it('fails when data-state-key is absent', () => {
    const node = vnode('ul', { 'data-state-each': 'x' })
    expect(() => expect(node).toHaveEach({ list: 'x', key: 'id' }))
      .toThrow(/data-state-each and data-state-key/)
  })

  it('fails when list mismatches', () => {
    const node = vnode('ul', {
      'data-state-each': 'calculator.calculations',
      'data-state-key': 'id',
    })
    expect(() => expect(node).toHaveEach({ list: 'other.list', key: 'id' }))
      .toThrow(/each config/)
  })

  it('fails when key mismatches', () => {
    const node = vnode('ul', {
      'data-state-each': 'calculator.calculations',
      'data-state-key': 'id',
    })
    expect(() => expect(node).toHaveEach({ list: 'calculator.calculations', key: 'uuid' }))
      .toThrow(/each config/)
  })
})

describe('toHaveEach — negated assertions', () => {
  it('.not.toHaveEach with wrong list passes', () => {
    const node = vnode('ul', {
      'data-state-each': 'calculator.calculations',
      'data-state-key': 'id',
    })
    expect(node).not.toHaveEach({ list: 'other.list', key: 'id' })
  })

  it('.not.toHaveEach with matching config fails', () => {
    const node = vnode('ul', {
      'data-state-each': 'calculator.calculations',
      'data-state-key': 'id',
    })
    expect(() => expect(node).not.toHaveEach({
      list: 'calculator.calculations',
      key: 'id',
    })).toThrow(/NOT to have each config/)
  })
})

describe('toHaveEach — DOM element input', () => {
  it('works with a real DOM element', () => {
    const el = document.createElement('ul')
    el.setAttribute('data-state-each', 'calculator.calculations')
    el.setAttribute('data-state-key', 'id')
    expect(el).toHaveEach({ list: 'calculator.calculations', key: 'id' })
  })
})

// ─── toHaveEachTemplate ──────────────────────────────────────────────

describe('toHaveEachTemplate — pass cases (vnode)', () => {
  it('matches when a direct template child exists', () => {
    const node = vnode('ul', {}, [
      vnode('template', { 'data-each-template': '' }),
    ])
    expect(node).toHaveEachTemplate()
  })

  it('matches when a template descendant exists', () => {
    const node = vnode('ul', {}, [
      vnode('div', {}, [
        vnode('template', { 'data-each-template': '' }),
      ]),
    ])
    expect(node).toHaveEachTemplate()
  })
})

describe('toHaveEachTemplate — fail cases (vnode)', () => {
  it('fails when no template is present', () => {
    const node = vnode('ul', {}, [vnode('li', {})])
    expect(() => expect(node).toHaveEachTemplate())
      .toThrow(/template data-each-template/)
  })

  it('fails when a template exists but lacks data-each-template', () => {
    const node = vnode('ul', {}, [vnode('template', {})])
    expect(() => expect(node).toHaveEachTemplate())
      .toThrow(/template data-each-template/)
  })

  it('fails when a div (not template) has the attribute', () => {
    const node = vnode('ul', {}, [
      vnode('div', { 'data-each-template': '' }),
    ])
    expect(() => expect(node).toHaveEachTemplate())
      .toThrow(/template data-each-template/)
  })
})

describe('toHaveEachTemplate — negated assertions', () => {
  it('.not.toHaveEachTemplate passes when no template is present', () => {
    const node = vnode('ul', {}, [vnode('li', {})])
    expect(node).not.toHaveEachTemplate()
  })

  it('.not.toHaveEachTemplate fails when a template IS present', () => {
    const node = vnode('ul', {}, [vnode('template', { 'data-each-template': '' })])
    expect(() => expect(node).not.toHaveEachTemplate())
      .toThrow(/NOT to have a <template/)
  })
})

describe('toHaveEachTemplate — DOM element input', () => {
  it('works with a real DOM element', () => {
    const el = document.createElement('ul')
    const template = document.createElement('template')
    template.setAttribute('data-each-template', '')
    el.appendChild(template)
    expect(el).toHaveEachTemplate()
  })

  it('fails on a DOM element without template', () => {
    const el = document.createElement('ul')
    expect(() => expect(el).toHaveEachTemplate()).toThrow(/template/)
  })
})
