// @vitest-environment jsdom
// src/testing/getSetHtml.test.ts

import { describe, it, expect } from 'vitest'
import { getSetHtml } from './getSetHtml.ts'

describe('getSetHtml — Element input', () => {
  it('reads the signal id from an Element', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-html', 'home.content')
    expect(getSetHtml(el)).toBe('home.content')
  })

  it('reads a per-row signal id (__each-item__ prefix)', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-html', '__each-item__:a:body')
    expect(getSetHtml(el)).toBe('__each-item__:a:body')
  })

  it('returns null when the attribute is absent', () => {
    const el = document.createElement('div')
    expect(getSetHtml(el)).toBeNull()
  })

  it('returns empty string when the attribute is present with an empty value', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-html', '')
    expect(getSetHtml(el)).toBe('')
  })

  it('returns the raw string (does not JSON-parse the value)', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-html', '"home.content"')
    expect(getSetHtml(el)).toBe('"home.content"')
  })
})

describe('getSetHtml — specificity', () => {
  it('ignores other state attributes on the same element', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-html', 'home.content')
    el.setAttribute('data-state-text', 'home.sum')
    el.setAttribute('data-state-model', 'home.num1')
    expect(getSetHtml(el)).toBe('home.content')
  })

  it('works on any element type (no restriction)', () => {
    const el = document.createElement('section')
    el.setAttribute('data-state-html', 'home.body')
    expect(getSetHtml(el)).toBe('home.body')
  })
})
