// @vitest-environment jsdom
// src/testing/getSetText.test.ts

import { describe, it, expect } from 'vitest'
import { getSetText } from './getSetText.ts'

describe('getSetText — Element input', () => {
  it('reads the signal id from an Element', () => {
    const el = document.createElement('span')
    el.setAttribute('data-state-text', 'home.sum')
    expect(getSetText(el)).toBe('home.sum')
  })

  it('reads a per-row signal id (__each-item__ prefix)', () => {
    const el = document.createElement('span')
    el.setAttribute('data-state-text', '__each-item__:a:name')
    expect(getSetText(el)).toBe('__each-item__:a:name')
  })

  it('returns null when the attribute is absent', () => {
    const el = document.createElement('span')
    expect(getSetText(el)).toBeNull()
  })

  it('returns empty string when the attribute is present with an empty value', () => {
    const el = document.createElement('span')
    el.setAttribute('data-state-text', '')
    expect(getSetText(el)).toBe('')
  })

  it('returns the raw string (does not JSON-parse the value)', () => {
    const el = document.createElement('span')
    el.setAttribute('data-state-text', '"home.sum"')
    expect(getSetText(el)).toBe('"home.sum"')
  })
})

describe('getSetText — specificity', () => {
  it('ignores other state attributes on the same element', () => {
    const el = document.createElement('span')
    el.setAttribute('data-state-text', 'home.sum')
    el.setAttribute('data-state-model', 'home.num1')
    el.setAttribute('data-state-html', 'home.content')
    expect(getSetText(el)).toBe('home.sum')
  })

  it('works on a button element (no type restriction)', () => {
    const el = document.createElement('button')
    el.setAttribute('data-state-text', 'home.label')
    expect(getSetText(el)).toBe('home.label')
  })
})
