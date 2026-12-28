// src/testing/parseSelector.test.ts

import { describe, it, expect } from 'vitest'
import { parseSelector } from './parseSelector.ts'

describe('parseSelector — single-part selectors', () => {
  it('wraps a bare tag as a one-element chain', () => {
    expect(parseSelector('form')).toEqual([{ tag: 'form' }])
  })

  it('wraps a bare class as a one-element chain', () => {
    expect(parseSelector('.calc-form')).toEqual([{ className: 'calc-form' }])
  })

  it('wraps a bare id as a one-element chain', () => {
    expect(parseSelector('#main')).toEqual([{ id: 'main' }])
  })

  it('wraps a bare attribute as a one-element chain', () => {
    expect(parseSelector('[data-state-on-click]')).toEqual([{ attr: 'data-state-on-click' }])
  })

  it('wraps tag + class', () => {
    expect(parseSelector('form.calc-form')).toEqual([{ tag: 'form', className: 'calc-form' }])
  })

  it('wraps tag + id', () => {
    expect(parseSelector('form#main')).toEqual([{ tag: 'form', id: 'main' }])
  })

  it('wraps all four: tag + class + id + attribute', () => {
    expect(parseSelector('button.calc-btn#submit[data-state-on-click]')).toEqual([
      { tag: 'button', className: 'calc-btn', id: 'submit', attr: 'data-state-on-click' },
    ])
  })
})

describe('parseSelector — descendant chains', () => {
  it('splits on space into a chain', () => {
    expect(parseSelector('#calculator .buttons button')).toEqual([
      { id: 'calculator' },
      { className: 'buttons' },
      { tag: 'button' },
    ])
  })

  it('handles two-part chain', () => {
    expect(parseSelector('form input')).toEqual([
      { tag: 'form' },
      { tag: 'input' },
    ])
  })

  it('handles four-part chain', () => {
    expect(parseSelector('#calculator form .buttons button')).toEqual([
      { id: 'calculator' },
      { tag: 'form' },
      { className: 'buttons' },
      { tag: 'button' },
    ])
  })

  it('each part can have multiple constraints', () => {
    expect(parseSelector('form.calc-form .buttons button.calc-btn#submit')).toEqual([
      { tag: 'form', className: 'calc-form' },
      { className: 'buttons' },
      { tag: 'button', className: 'calc-btn', id: 'submit' },
    ])
  })

  it('collapses multiple spaces between parts', () => {
    expect(parseSelector('#calculator   .buttons    button')).toEqual([
      { id: 'calculator' },
      { className: 'buttons' },
      { tag: 'button' },
    ])
  })

  it('handles leading and trailing whitespace', () => {
    expect(parseSelector('  #calculator .buttons button  ')).toEqual([
      { id: 'calculator' },
      { className: 'buttons' },
      { tag: 'button' },
    ])
  })
})

describe('parseSelector — edge cases', () => {
  it('returns a single empty part for an empty string (matches anything)', () => {
    // Backward-compatible: empty selector still matches any node
    expect(parseSelector('')).toEqual([{}])
  })

  it('returns a single empty part for whitespace-only', () => {
    expect(parseSelector('   ')).toEqual([{}])
  })

  it('handles class names with multiple hyphens', () => {
    expect(parseSelector('.calc-row-btn-remove')).toEqual([{ className: 'calc-row-btn-remove' }])
  })

  it('handles ids with hyphens', () => {
    expect(parseSelector('#my-form')).toEqual([{ id: 'my-form' }])
  })

  it('handles tag names with digits', () => {
    expect(parseSelector('h1')).toEqual([{ tag: 'h1' }])
  })
})
