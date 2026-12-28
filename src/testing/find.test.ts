// src/testing/find.test.ts

import { describe, it, expect } from 'vitest'
import { find } from './find.ts'
import type { Vnode } from '../types.ts'

function v(
  tag: string,
  props: Record<string, unknown> = {},
  children: any[] = [],
): any {
  return { tag, props, children }
}

const tree = v('div', { class: 'wrap' }, [
  v('form', { class: 'calc-form', id: 'main' }, [
    v('input', { class: 'calc-input', 'data-state-model': 'home.num1' }),
    v('button', { class: 'calc-btn', 'data-state-on-click': '{"id":"home.save"}' }),
  ]),
  v('span', { 'data-state-text': 'home.sum' }),
  v('ul', { class: 'calc-list', 'data-state-each': 'home.calculations', 'data-state-key': 'id' }),
])

describe('find — by tag', () => {
  it('finds the first matching element by tag', () => {
    const result = find(tree, 'form')
    expect(result).not.toBeNull()
    expect(result!.tag).toBe('form')
  })

  it('finds a nested element', () => {
    const result = find(tree, 'input')
    expect(result).not.toBeNull()
    expect(result!.props['data-state-model']).toBe('home.num1')
  })

  it('returns null when the tag is not present', () => {
    expect(find(tree, 'select')).toBeNull()
  })
})

describe('find — by class', () => {
  it('finds by a single class', () => {
    const result = find(tree, '.calc-form')
    expect(result).not.toBeNull()
    expect(result!.tag).toBe('form')
  })

  it('does not match a partial class name', () => {
    expect(find(tree, '.calc')).toBeNull()
  })

  it('does not match a longer class that starts with the query', () => {
    expect(find(tree, '.calc-form-hero')).toBeNull()
  })

  it('matches when the class is one of several', () => {
    const t = v('div', { class: 'btn primary calc-btn large' })
    const result = find(t, '.calc-btn')
    expect(result).not.toBeNull()
  })
})

describe('find — by id', () => {
  it('finds by id', () => {
    const result = find(tree, '#main')
    expect(result).not.toBeNull()
    expect(result!.tag).toBe('form')
  })

  it('returns null when the id is not present', () => {
    expect(find(tree, '#nonexistent')).toBeNull()
  })
})

describe('find — by tag + class / id / attribute', () => {
  it('finds by tag + class', () => {
    const result = find(tree, 'form.calc-form')
    expect(result).not.toBeNull()
    expect(result!.tag).toBe('form')
  })

  it('finds by tag + id', () => {
    const result = find(tree, 'form#main')
    expect(result).not.toBeNull()
    expect(result!.props.id).toBe('main')
  })

  it('finds by attribute presence', () => {
    const result = find(tree, '[data-state-on-click]')
    expect(result).not.toBeNull()
    expect(result!.tag).toBe('button')
  })

  it('finds by tag + attribute', () => {
    const result = find(tree, 'button[data-state-on-click]')
    expect(result).not.toBeNull()
    expect(result!.tag).toBe('button')
  })

  it('returns null when tag + class does not match', () => {
    expect(find(tree, 'div.calc-form')).toBeNull()
  })
})

describe('find — traversal order', () => {
  it('returns the first match in pre-order (outer before inner)', () => {
    const t = v('div', { id: 'outer' }, [
      v('div', { id: 'inner-1' }),
      v('div', { id: 'inner-2' }),
    ])
    const first = find(t, 'div')
    expect(first!.props.id).toBe('outer')

    const firstInner = find(t, 'div#inner-1')
    expect(firstInner!.props.id).toBe('inner-1')
  })

  it('finds elements across multiple siblings', () => {
    const t = v('div', {}, [
      v('span', {}, []),
      v('p', {}, [v('strong')]),
      v('em'),
    ])
    expect(find(t, 'p')!.tag).toBe('p')
    expect(find(t, 'strong')!.tag).toBe('strong')
    expect(find(t, 'em')!.tag).toBe('em')
  })
})

describe('find — edge cases', () => {
  it('returns null for a null root', () => {
    expect(find(null as any, 'div')).toBeNull()
  })

  it('returns null for an empty tree', () => {
    expect(find(v('div'), 'span')).toBeNull()
  })

  it('handles a tree with only text children', () => {
    const t = v('div', {}, ['text', 42])
    const result = find(t, 'div')
    expect(result).not.toBeNull()
    expect(result!.tag).toBe('div')
  })
})

describe('find — descendant combinator', () => {
  const tree = v('div', { id: 'calculator' }, [
    v('form', {}, [
      v('div', { class: 'buttons' }, [
        v('button', { id: 'save' }),
        v('button', { id: 'reset' }),
      ]),
    ]),
    v('ul', { class: 'list' }, [
      v('li', { class: 'item' }, [
        v('div', { class: 'buttons' }, [
          v('button', { id: 'move-up' }),
        ]),
      ]),
    ]),
  ])

  it('finds the first button in any .buttons inside #calculator', () => {
    const result = find(tree, '#calculator .buttons button')
    expect(result).not.toBeNull()
    expect(result!.props.id).toBe('save')
  })

  it('finds a button specifically inside form .buttons', () => {
    const result = find(tree, 'form .buttons button')
    expect(result).not.toBeNull()
    expect(result!.props.id).toBe('save')
  })

  it('finds a button inside a list item', () => {
    const result = find(tree, '.item .buttons button')
    expect(result).not.toBeNull()
    expect(result!.props.id).toBe('move-up')
  })

  it('returns null when the chain is not satisfied', () => {
    expect(find(tree, '#calculator .other button')).toBeNull()
  })

  it('returns null when the outer part does not match', () => {
    expect(find(tree, '#nonexistent .buttons button')).toBeNull()
  })

  it('handles multi-part chains with more depth', () => {
    const result = find(tree, '#calculator form .buttons button#save')
    expect(result).not.toBeNull()
    expect(result!.props.id).toBe('save')
  })
})
