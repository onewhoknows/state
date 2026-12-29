// @vitest-environment jsdom
// src/testing/getSetAttribute.test.ts

import { describe, it, expect } from 'vitest'
import { getSetAttribute } from './getSetAttribute.ts'

describe('getSetAttribute — valid payloads', () => {
  it('parses a static-value payload', () => {
    const el = document.createElement('p')
    el.setAttribute(
      'data-state-attribute',
      JSON.stringify({
        condition: 'home.hasCalc',
        name: 'hidden',
        value: '',
      }),
    )
    expect(getSetAttribute(el)).toEqual({
      condition: 'home.hasCalc',
      name: 'hidden',
      value: '',
    })
  })

  it('parses a dynamic valueSignal payload', () => {
    const el = document.createElement('div')
    el.setAttribute(
      'data-state-attribute',
      JSON.stringify({
        condition: 'home.isActive',
        name: 'title',
        valueSignal: 'home.title',
      }),
    )
    expect(getSetAttribute(el)).toEqual({
      condition: 'home.isActive',
      name: 'title',
      valueSignal: 'home.title',
    })
  })

  it('parses a per-row condition payload (__each-item__ prefix)', () => {
    const el = document.createElement('div')
    el.setAttribute(
      'data-state-attribute',
      JSON.stringify({
        condition: '__each-item__:a:isPositive',
        name: 'class',
        value: 'positive',
      }),
    )
    expect(getSetAttribute(el)).toEqual({
      condition: '__each-item__:a:isPositive',
      name: 'class',
      value: 'positive',
    })
  })
})

describe('getSetAttribute — missing / absent', () => {
  it('returns null when the attribute is absent', () => {
    const el = document.createElement('div')
    expect(getSetAttribute(el)).toBeNull()
  })
})

describe('getSetAttribute — invalid payloads', () => {
  it('returns null on invalid JSON', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-attribute', 'not json')
    expect(getSetAttribute(el)).toBeNull()
  })

  it('returns null on non-object JSON (string)', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-attribute', '"string"')
    expect(getSetAttribute(el)).toBeNull()
  })

  it('returns null on null JSON', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-attribute', 'null')
    expect(getSetAttribute(el)).toBeNull()
  })

  it('returns null on empty string attribute', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-attribute', '')
    expect(getSetAttribute(el)).toBeNull()
  })

  it('returns null on numeric JSON', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-attribute', '42')
    expect(getSetAttribute(el)).toBeNull()
  })

  it('returns null on boolean JSON', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-attribute', 'true')
    expect(getSetAttribute(el)).toBeNull()
  })
})

describe('getSetAttribute — specificity', () => {
  it('ignores other state attributes on the same element', () => {
    const el = document.createElement('div')
    el.setAttribute(
      'data-state-attribute',
      JSON.stringify({ condition: 'a.b', name: 'class', value: 'y' }),
    )
    el.setAttribute('data-state-text', 'home.sum')
    el.setAttribute('data-state-model', 'home.num1')
    expect(getSetAttribute(el)).toEqual({ condition: 'a.b', name: 'class', value: 'y' })
  })
})
