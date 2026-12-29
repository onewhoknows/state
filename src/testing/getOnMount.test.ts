// @vitest-environment jsdom
// src/testing/getOnMount.test.ts

import { describe, it, expect } from 'vitest'
import { getOnMount } from './getOnMount.ts'

describe('getOnMount — Element input', () => {
  it('parses a valid payload from an Element', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-on-mount', JSON.stringify({ id: 'a.b', beArgs: {} }))
    expect(getOnMount(el)).toEqual({ id: 'a.b', beArgs: {} })
  })

  it('parses payload with beArgs and feEachItem', () => {
    const el = document.createElement('div')
    el.setAttribute(
      'data-state-on-mount',
      JSON.stringify({
        id: 'a.b',
        beArgs: { greeting: 'hello' },
        feEachItem: true,
      }),
    )
    expect(getOnMount(el)).toEqual({
      id: 'a.b',
      beArgs: { greeting: 'hello' },
      feEachItem: true,
    })
  })

  it('returns null when the attribute is absent', () => {
    const el = document.createElement('div')
    expect(getOnMount(el)).toBeNull()
  })

  it('returns null when only other state attributes are present', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-on-change', '{"id":"x"}')
    expect(getOnMount(el)).toBeNull()
  })
})

describe('getOnMount — invalid payloads', () => {
  it('returns null on invalid JSON', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-on-mount', 'not json')
    expect(getOnMount(el)).toBeNull()
  })

  it('returns null on non-object JSON (string)', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-on-mount', '"string"')
    expect(getOnMount(el)).toBeNull()
  })

  it('returns null on null JSON', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-on-mount', 'null')
    expect(getOnMount(el)).toBeNull()
  })

  it('returns null on empty string attribute', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-on-mount', '')
    expect(getOnMount(el)).toBeNull()
  })

  it('returns null on numeric JSON', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-on-mount', '42')
    expect(getOnMount(el)).toBeNull()
  })

  it('returns null on boolean JSON', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-on-mount', 'true')
    expect(getOnMount(el)).toBeNull()
  })
})

describe('getOnMount — specificity', () => {
  it('ignores other state attributes on the same element', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-on-mount', JSON.stringify({ id: 'a.b', beArgs: {} }))
    el.setAttribute('data-state-on-click', JSON.stringify({ id: 'c.d', beArgs: {} }))
    expect(getOnMount(el)).toEqual({ id: 'a.b', beArgs: {} })
  })
})
