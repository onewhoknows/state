// @vitest-environment jsdom
// src/testing/getOnEvent.test.ts

import { describe, it, expect } from 'vitest'
import { getOnEvent } from './getOnEvent.ts'

describe('getOnEvent — valid payloads', () => {
  it('parses a valid payload for a click event', () => {
    const el = document.createElement('button')
    el.setAttribute('data-state-on-click', JSON.stringify({ id: 'a.b', beArgs: {} }))
    expect(getOnEvent(el, 'click')).toEqual({ id: 'a.b', beArgs: {} })
  })

  it('parses a payload with beArgs, options, and feEachItem', () => {
    const el = document.createElement('button')
    el.setAttribute(
      'data-state-on-click',
      JSON.stringify({
        id: 'a.b',
        beArgs: { x: 1 },
        options: { capture: true },
        feEachItem: true,
      }),
    )
    expect(getOnEvent(el, 'click')).toEqual({
      id: 'a.b',
      beArgs: { x: 1 },
      options: { capture: true },
      feEachItem: true,
    })
  })

  it('respects the eventName in the attribute lookup', () => {
    const el = document.createElement('form')
    el.setAttribute('data-state-on-submit', JSON.stringify({ id: 'a.b', beArgs: {} }))
    expect(getOnEvent(el, 'submit')).toEqual({ id: 'a.b', beArgs: {} })
  })

  it('handles custom event names (hyphenated)', () => {
    const el = document.createElement('button')
    el.setAttribute('data-state-on-custom-event', JSON.stringify({ id: 'x.y', beArgs: {} }))
    expect(getOnEvent(el, 'custom-event')).toEqual({ id: 'x.y', beArgs: {} })
  })
})

describe('getOnEvent — missing / absent', () => {
  it('returns null when the attribute is absent', () => {
    const el = document.createElement('div')
    expect(getOnEvent(el, 'click')).toBeNull()
  })

  it('returns null for a different eventName than the one present', () => {
    const el = document.createElement('button')
    el.setAttribute('data-state-on-click', JSON.stringify({ id: 'a.b', beArgs: {} }))
    expect(getOnEvent(el, 'submit')).toBeNull()
  })
})

describe('getOnEvent — invalid payloads', () => {
  it('returns null on invalid JSON (parse throws → catch branch)', () => {
    const el = document.createElement('button')
    el.setAttribute('data-state-on-click', 'not json')
    expect(getOnEvent(el, 'click')).toBeNull()
  })

  it('returns null on empty string attribute (JSON.parse throws)', () => {
    const el = document.createElement('button')
    el.setAttribute('data-state-on-click', '')
    expect(getOnEvent(el, 'click')).toBeNull()
  })

  it('returns null on null JSON (parsed is null → !parsed branch)', () => {
    const el = document.createElement('button')
    el.setAttribute('data-state-on-click', 'null')
    expect(getOnEvent(el, 'click')).toBeNull()
  })

  it('returns null on false JSON (parsed is false → !parsed branch)', () => {
    const el = document.createElement('button')
    el.setAttribute('data-state-on-click', 'false')
    expect(getOnEvent(el, 'click')).toBeNull()
  })

  it('returns null on numeric JSON (typeof !== object branch)', () => {
    const el = document.createElement('button')
    el.setAttribute('data-state-on-click', '42')
    expect(getOnEvent(el, 'click')).toBeNull()
  })

  it('returns null on boolean JSON true (typeof !== object branch)', () => {
    const el = document.createElement('button')
    el.setAttribute('data-state-on-click', 'true')
    expect(getOnEvent(el, 'click')).toBeNull()
  })

  it('returns null on string JSON (typeof !== object branch)', () => {
    const el = document.createElement('button')
    el.setAttribute('data-state-on-click', '"string"')
    expect(getOnEvent(el, 'click')).toBeNull()
  })
})

describe('getOnEvent — specificity', () => {
  it('ignores other state attributes on the same element', () => {
    const el = document.createElement('button')
    el.setAttribute('data-state-on-click', JSON.stringify({ id: 'a.b', beArgs: {} }))
    el.setAttribute('data-state-on-submit', JSON.stringify({ id: 'c.d', beArgs: {} }))
    el.setAttribute('data-state-text', 'home.sum')

    expect(getOnEvent(el, 'click')).toEqual({ id: 'a.b', beArgs: {} })
    expect(getOnEvent(el, 'submit')).toEqual({ id: 'c.d', beArgs: {} })
  })
})
