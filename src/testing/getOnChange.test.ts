// @vitest-environment jsdom
// src/testing/getOnChange.test.ts

import { describe, it, expect } from 'vitest'
import { getOnChange } from './getOnChange.ts'

describe('getOnChange — valid payloads', () => {
  it('parses a valid payload', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-on-change', JSON.stringify({ id: 'a.b' }))
    expect(getOnChange(el)).toEqual({ id: 'a.b' })
  })

  it('parses a payload with beArgs and feEachItem', () => {
    const el = document.createElement('div')
    el.setAttribute(
      'data-state-on-change',
      JSON.stringify({
        id: 'a.b',
        beArgs: { prefix: 'Total:' },
        feEachItem: true,
      }),
    )
    expect(getOnChange(el)).toEqual({
      id: 'a.b',
      beArgs: { prefix: 'Total:' },
      feEachItem: true,
    })
  })
})

describe('getOnChange — missing / absent', () => {
  it('returns null when the attribute is absent', () => {
    const el = document.createElement('div')
    expect(getOnChange(el)).toBeNull()
  })

  it('returns null when only other state attributes are present', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-text', 'x.y')
    el.setAttribute('data-state-on-click', JSON.stringify({ id: 'a.b', beArgs: {} }))
    expect(getOnChange(el)).toBeNull()
  })
})

describe('getOnChange — invalid payloads', () => {
  it('returns null on invalid JSON (parse throws → catch branch)', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-on-change', 'not json')
    expect(getOnChange(el)).toBeNull()
  })

  it('returns null on empty string attribute (JSON.parse throws)', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-on-change', '')
    expect(getOnChange(el)).toBeNull()
  })

  it('returns null on null JSON (parsed is null → !parsed branch)', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-on-change', 'null')
    expect(getOnChange(el)).toBeNull()
  })

  it('returns null on false JSON (parsed is false → !parsed branch)', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-on-change', 'false')
    expect(getOnChange(el)).toBeNull()
  })

  it('returns null on numeric JSON (typeof !== object branch)', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-on-change', '42')
    expect(getOnChange(el)).toBeNull()
  })

  it('returns null on boolean JSON true (typeof !== object branch)', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-on-change', 'true')
    expect(getOnChange(el)).toBeNull()
  })

  it('returns null on string JSON (typeof !== object branch)', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-on-change', '"string"')
    expect(getOnChange(el)).toBeNull()
  })
})

describe('getOnChange — specificity', () => {
  it('ignores other state attributes on the same element', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-on-change', JSON.stringify({ id: 'calc.title' }))
    el.setAttribute('data-state-text', 'home.sum')
    el.setAttribute('data-state-on-mount', JSON.stringify({ id: 'a.b', beArgs: {} }))
    expect(getOnChange(el)).toEqual({ id: 'calc.title' })
  })
})
