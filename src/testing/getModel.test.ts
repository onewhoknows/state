// @vitest-environment jsdom
// src/testing/getModel.test.ts

import { describe, it, expect } from 'vitest'
import { getModel } from './getModel.ts'

describe('getModel — Element input', () => {
  it('reads the signal id from an Element', () => {
    const el = document.createElement('input')
    el.setAttribute('data-state-model', 'home.num1')
    expect(getModel(el)).toBe('home.num1')
  })

  it('reads a per-row signal id (__each-item__ prefix)', () => {
    const el = document.createElement('input')
    el.setAttribute('data-state-model', '__each-item__:a:name')
    expect(getModel(el)).toBe('__each-item__:a:name')
  })

  it('returns null when the attribute is absent', () => {
    const el = document.createElement('input')
    expect(getModel(el)).toBeNull()
  })

  it('returns empty string when the attribute is present with an empty value', () => {
    const el = document.createElement('input')
    el.setAttribute('data-state-model', '')
    expect(getModel(el)).toBe('')
  })

  it('returns the raw string (does not JSON-parse the value)', () => {
    const el = document.createElement('input')
    el.setAttribute('data-state-model', '"home.num1"')
    expect(getModel(el)).toBe('"home.num1"')
  })
})

describe('getModel — element type support', () => {
  it('works on a textarea element', () => {
    const ta = document.createElement('textarea')
    ta.setAttribute('data-state-model', 'home.bio')
    expect(getModel(ta)).toBe('home.bio')
  })

  it('works on a select element', () => {
    const select = document.createElement('select')
    select.setAttribute('data-state-model', 'home.country')
    expect(getModel(select)).toBe('home.country')
  })

  it('works on any element type (no restriction at getter level)', () => {
    const div = document.createElement('div')
    div.setAttribute('data-state-model', 'home.anything')
    expect(getModel(div)).toBe('home.anything')
  })
})

describe('getModel — specificity', () => {
  it('ignores other state attributes on the same element', () => {
    const el = document.createElement('input')
    el.setAttribute('data-state-model', 'home.num1')
    el.setAttribute('data-state-text', 'home.sum')
    el.setAttribute('data-state-html', 'home.content')
    expect(getModel(el)).toBe('home.num1')
  })
})
