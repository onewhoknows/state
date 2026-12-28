// src/testing/findAll.test.ts

import { describe, it, expect } from 'vitest'
import { findAll } from './findAll.ts'

function v(
  tag: string,
  props: Record<string, unknown> = {},
  children: any[] = [],
): any {
  return { tag, props, children }
}

describe('findAll — basic', () => {
  it('returns all matching elements by tag', () => {
    const tree = v('div', {}, [
      v('button', { class: 'a' }),
      v('button', { class: 'b' }),
      v('span'),
    ])
    const buttons = findAll(tree, 'button')
    expect(buttons).toHaveLength(2)
    expect(buttons[0]!.props.class).toBe('a')
    expect(buttons[1]!.props.class).toBe('b')
  })

  it('returns an empty array when nothing matches', () => {
    const tree = v('div', {}, [v('span')])
    expect(findAll(tree, 'button')).toEqual([])
  })

  it('returns an empty array for a null root', () => {
    expect(findAll(null as any, 'div')).toEqual([])
  })

  it('finds nested elements at all depths', () => {
    const tree = v('div', {}, [
      v('span'),
      v('form', {}, [v('span'), v('button', {}, [v('span')])]),
    ])
    const spans = findAll(tree, 'span')
    expect(spans).toHaveLength(3)
  })
})

describe('findAll — order', () => {
  it('returns matches in pre-order document order', () => {
    const tree = v('div', { id: '1' }, [
      v('div', { id: '2' }, [v('div', { id: '3' })]),
      v('div', { id: '4' }),
    ])
    const divs = findAll(tree, 'div')
    expect(divs.map((d) => d.props.id)).toEqual(['1', '2', '3', '4'])
  })
})

describe('findAll — by class / id / attribute', () => {
  it('finds by class (word-boundary match)', () => {
    const tree = v('div', {}, [
      v('button', { class: 'calc-btn' }),
      v('button', { class: 'btn calc-btn primary' }),
      v('button', { class: 'calc-btn-hero' }),  // should NOT match
    ])
    const btns = findAll(tree, '.calc-btn')
    expect(btns).toHaveLength(2)
  })

  it('finds by id', () => {
    const tree = v('div', {}, [
      v('span', { id: 'x' }),
      v('span', { id: 'y' }),
    ])
    expect(findAll(tree, '#x')).toHaveLength(1)
  })

  it('finds by attribute presence', () => {
    const tree = v('div', {}, [
      v('button', { 'data-state-on-click': '{}' }),
      v('button', { 'data-state-on-change': '{}' }),
      v('button', {}),
    ])
    const withClick = findAll(tree, '[data-state-on-click]')
    expect(withClick).toHaveLength(1)
  })
})

describe('findAll — combinations', () => {
  it('finds by tag + class', () => {
    const tree = v('div', {}, [
      v('button', { class: 'btn' }),
      v('a', { class: 'btn' }),
      v('button', { class: 'btn' }),
    ])
    expect(findAll(tree, 'button.btn')).toHaveLength(2)
    expect(findAll(tree, 'a.btn')).toHaveLength(1)
  })

  it('finds by tag + attribute', () => {
    const tree = v('div', {}, [
      v('button', { 'data-state-on-click': '{}' }),
      v('span', { 'data-state-on-click': '{}' }),
    ])
    expect(findAll(tree, 'button[data-state-on-click]')).toHaveLength(1)
  })
})

describe('findAll — edge cases', () => {
  it('handles a tree with no matching tags at any depth', () => {
    const tree = v('div', {}, [v('div', {}, [v('div')])])
    expect(findAll(tree, 'button')).toEqual([])
  })

  it('returns a new array on every call (not shared)', () => {
    const tree = v('div', {}, [v('span'), v('span')])
    const first = findAll(tree, 'span')
    const second = findAll(tree, 'span')
    expect(first).not.toBe(second)
    expect(first).toEqual(second)
  })
})

describe('findAll — descendant combinator', () => {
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
          v('button', { id: 'move-down' }),
        ]),
      ]),
    ]),
  ])

  it('finds all buttons inside any .buttons inside #calculator', () => {
    const buttons = findAll(tree, '#calculator .buttons button')
    expect(buttons.map(b => b.props.id)).toEqual(['save', 'reset', 'move-up', 'move-down'])
  })

  it('finds only form buttons', () => {
    const buttons = findAll(tree, 'form .buttons button')
    expect(buttons.map(b => b.props.id)).toEqual(['save', 'reset'])
  })

  it('finds only row buttons', () => {
    const buttons = findAll(tree, '.item .buttons button')
    expect(buttons.map(b => b.props.id)).toEqual(['move-up', 'move-down'])
  })

  it('returns empty array when chain is not satisfied', () => {
    expect(findAll(tree, '#calculator .other button')).toEqual([])
  })

  it('respects document order (outer ancestors first)', () => {
    // Both buttons live inside #calculator > .buttons > button
    // Pre-order: save before reset
    const buttons = findAll(tree, '#calculator .buttons button')
    expect(buttons[0].props.id).toBe('save')
    expect(buttons[1].props.id).toBe('reset')
  })
})