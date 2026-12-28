// src/testing/matchesChain.test.ts

import { describe, it, expect } from 'vitest'
import { matchesChain } from './matchesChain.ts'
import { parseSelector } from './parseSelector.ts'
import type { Vnode } from '../types.ts'

function vnode(tag: string, props: Record<string, unknown> = {}): Vnode {
  return { tag, props, children: [] } as Vnode
}

describe('matchesChain — single-part chain (delegates to matchesSelector)', () => {
  it('matches a simple tag when there are no ancestors', () => {
    expect(matchesChain(vnode('button'), [], parseSelector('button'))).toBe(true)
  })

  it('fails when the tag mismatches', () => {
    expect(matchesChain(vnode('div'), [], parseSelector('button'))).toBe(false)
  })

  it('handles an empty selector (matches anything)', () => {
    expect(matchesChain(vnode('div'), [], parseSelector(''))).toBe(true)
  })
})

describe('matchesChain — two-part chain (descendant)', () => {
  const chain = parseSelector('form button')

  it('matches when the ancestor provides the parent part', () => {
    const ancestors = [vnode('form')]
    expect(matchesChain(vnode('button'), ancestors, chain)).toBe(true)
  })

  it('fails when the ancestor does not match the parent part', () => {
    const ancestors = [vnode('div')]
    expect(matchesChain(vnode('button'), ancestors, chain)).toBe(false)
  })

  it('fails when there are no ancestors', () => {
    expect(matchesChain(vnode('button'), [], chain)).toBe(false)
  })

  it('finds the parent at any depth (grandparent+)', () => {
    const ancestors = [vnode('form'), vnode('div'), vnode('div')]
    expect(matchesChain(vnode('button'), ancestors, chain)).toBe(true)
  })

  it('fails when the target mismatches even if the ancestor matches', () => {
    const ancestors = [vnode('form')]
    expect(matchesChain(vnode('span'), ancestors, chain)).toBe(false)
  })
})

describe('matchesChain — three-part chain (descendant, order enforced)', () => {
  const chain = parseSelector('#calculator .buttons button')

  it('matches on a valid descendant path', () => {
    const ancestors = [
      vnode('div', { id: 'calculator' }),
      vnode('form'),
      vnode('div', { class: 'buttons' }),
    ]
    expect(matchesChain(vnode('button'), ancestors, chain)).toBe(true)
  })

  it('fails when the middle part is missing', () => {
    const ancestors = [
      vnode('div', { id: 'calculator' }),
      vnode('form'),
    ]
    expect(matchesChain(vnode('button'), ancestors, chain)).toBe(false)
  })

  it('fails when the outer part is missing', () => {
    const ancestors = [
      vnode('div', { class: 'buttons' }),
    ]
    expect(matchesChain(vnode('button'), ancestors, chain)).toBe(false)
  })

  it('enforces order — #calculator must be an ancestor of .buttons', () => {
    const ancestors = [
      vnode('div', { class: 'buttons' }),
      vnode('div', { id: 'calculator' }),
    ]
    // .buttons is an ancestor of button, but #calculator is INSIDE .buttons
    // (in the DOM the outer ancestor is [0], inner is last)
    // Wait — ancestors array is root-first, so [0] is root. That means
    // .buttons is the outer container and #calculator is the inner one.
    // Chain requires #calculator OUTER of .buttons. So this fails.
    expect(matchesChain(vnode('button'), ancestors, chain)).toBe(false)
  })

  it('matches when the middle part is found at a shallower level than expected', () => {
    // #calculator > .buttons > div > div > button — .buttons is far up
    const ancestors = [
      vnode('div', { id: 'calculator' }),
      vnode('div', { class: 'buttons' }),
      vnode('div'),
      vnode('div'),
    ]
    expect(matchesChain(vnode('button'), ancestors, chain)).toBe(true)
  })

  it('handles extra unmatched ancestors between matched ones', () => {
    const ancestors = [
      vnode('div', { id: 'calculator' }),
      vnode('form'),
      vnode('div'),
      vnode('div', { class: 'buttons' }),
      vnode('section'),
    ]
    expect(matchesChain(vnode('button'), ancestors, chain)).toBe(true)
  })
})

describe('matchesChain — empty chain', () => {
  it('returns false for an empty chain', () => {
    expect(matchesChain(vnode('div'), [], [])).toBe(false)
  })
})
