// src/testing/parseSelector.test.ts

import { describe, it, expect } from 'vitest'
import { parseSelector } from './parseSelector.ts'

describe('parseSelector — single dimensions', () => {
  it('parses a bare tag', () => {
    expect(parseSelector('form')).toEqual({ tag: 'form' })
  })

  it('parses a bare class', () => {
    expect(parseSelector('.calc-form')).toEqual({ className: 'calc-form' })
  })

  it('parses a bare id', () => {
    expect(parseSelector('#main')).toEqual({ id: 'main' })
  })

  it('parses a bare attribute selector', () => {
    expect(parseSelector('[data-state-on-click]')).toEqual({ attr: 'data-state-on-click' })
  })

  it('parses an attribute with hyphens', () => {
    expect(parseSelector('[data-each-item]')).toEqual({ attr: 'data-each-item' })
  })
})

describe('parseSelector — combinations', () => {
  it('parses tag + class', () => {
    expect(parseSelector('form.calc-form')).toEqual({ tag: 'form', className: 'calc-form' })
  })

  it('parses tag + id', () => {
    expect(parseSelector('form#main')).toEqual({ tag: 'form', id: 'main' })
  })

  it('parses class + id', () => {
    expect(parseSelector('.calc-form#main')).toEqual({ className: 'calc-form', id: 'main' })
  })

  it('parses all three: tag + class + id', () => {
    expect(parseSelector('form.calc-form#main')).toEqual({
      tag: 'form',
      className: 'calc-form',
      id: 'main',
    })
  })

  it('parses tag + class + attribute', () => {
    expect(parseSelector('button.calc-btn[data-state-on-click]')).toEqual({
      tag: 'button',
      className: 'calc-btn',
      attr: 'data-state-on-click',
    })
  })

  it('parses tag + id + attribute', () => {
    expect(parseSelector('button#submit[data-state-on-click]')).toEqual({
      tag: 'button',
      id: 'submit',
      attr: 'data-state-on-click',
    })
  })

  it('parses all four: tag + class + id + attribute', () => {
    expect(parseSelector('button.calc-btn#submit[data-state-on-click]')).toEqual({
      tag: 'button',
      className: 'calc-btn',
      id: 'submit',
      attr: 'data-state-on-click',
    })
  })
})

describe('parseSelector — edge cases', () => {
  it('returns an empty object for an empty string', () => {
    expect(parseSelector('')).toEqual({})
  })

  it('handles class names with multiple hyphens', () => {
    expect(parseSelector('.calc-row-btn-remove')).toEqual({ className: 'calc-row-btn-remove' })
  })

  it('handles ids with hyphens', () => {
    expect(parseSelector('#my-form')).toEqual({ id: 'my-form' })
  })

  it('handles tag names with digits', () => {
    expect(parseSelector('h1')).toEqual({ tag: 'h1' })
  })

  it('trims whitespace around the selector', () => {
    expect(parseSelector('  form  ')).toEqual({ tag: 'form' })
  })
})
