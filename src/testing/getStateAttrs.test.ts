// @vitest-environment jsdom
// src/testing/getStateAttrs.test.ts

import { describe, it, expect } from 'vitest'
import { getStateAttrs } from './getStateAttrs.ts'

describe('getStateAttrs — attribute collection', () => {
  it('returns all data-state-* and data-each-* attributes, non-state stripped', () => {
    const el = document.createElement('button')
    el.setAttribute('class', 'calc-btn')
    el.setAttribute('id', 'submit')
    el.setAttribute('data-state-on-click', JSON.stringify({ id: 'home.save', beArgs: {} }))
    el.setAttribute('data-state-text', 'home.label')

    expect(getStateAttrs(el)).toEqual({
      'data-state-on-click': { id: 'home.save', beArgs: {} },
      'data-state-text': 'home.label',
    })
  })

  it('parses JSON payloads (event, change, mount, attribute)', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-on-click', JSON.stringify({ id: 'a.b', beArgs: { x: 1 } }))
    el.setAttribute('data-state-on-change', JSON.stringify({ id: 'c.d' }))
    el.setAttribute('data-state-on-mount', JSON.stringify({ id: 'e.f', beArgs: {} }))
    el.setAttribute('data-state-attribute', JSON.stringify({ condition: 'g.h', name: 'class', value: 'y' }))

    const attrs = getStateAttrs(el)
    expect(attrs['data-state-on-click']).toEqual({ id: 'a.b', beArgs: { x: 1 } })
    expect(attrs['data-state-on-change']).toEqual({ id: 'c.d' })
    expect(attrs['data-state-on-mount']).toEqual({ id: 'e.f', beArgs: {} })
    expect(attrs['data-state-attribute']).toEqual({ condition: 'g.h', name: 'class', value: 'y' })
  })

  it('keeps non-JSON strings as raw values (text, model, html, each keys)', () => {
    const el = document.createElement('span')
    el.setAttribute('data-state-text', 'home.sum')
    el.setAttribute('data-state-model', 'home.num1')
    el.setAttribute('data-state-html', 'home.content')
    el.setAttribute('data-state-each', 'home.rows')
    el.setAttribute('data-state-key', 'id')

    const attrs = getStateAttrs(el)
    expect(attrs['data-state-text']).toBe('home.sum')
    expect(attrs['data-state-model']).toBe('home.num1')
    expect(attrs['data-state-html']).toBe('home.content')
    expect(attrs['data-state-each']).toBe('home.rows')
    expect(attrs['data-state-key']).toBe('id')
  })

  it('handles data-each-item and data-each-template prefixes', () => {
    const el = document.createElement('div')
    el.setAttribute('data-each-item', 'a')
    el.setAttribute('data-each-template', '')

    const attrs = getStateAttrs(el)
    expect(attrs['data-each-item']).toBe('a')
    expect(attrs['data-each-template']).toBe('')
  })

  it('returns an empty object when no state attrs are present', () => {
    const el = document.createElement('div')
    el.setAttribute('class', 'x')
    el.setAttribute('id', 'y')
    expect(getStateAttrs(el)).toEqual({})
  })

  it('returns an empty object for a bare element with no attributes', () => {
    const el = document.createElement('div')
    expect(getStateAttrs(el)).toEqual({})
  })
})

describe('getStateAttrs — wired marker exclusion', () => {
  it('excludes data-state-wired from the map', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-text', 'home.sum')
    el.setAttribute('data-state-wired', '')

    expect(getStateAttrs(el)).toEqual({
      'data-state-text': 'home.sum',
    })
  })

  it('excludes data-state-on-change-wired from the map', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-on-change', JSON.stringify({ id: 'calc.title' }))
    el.setAttribute('data-state-on-change-wired', '')

    expect(getStateAttrs(el)).toEqual({
      'data-state-on-change': { id: 'calc.title' },
    })
  })

  it('excludes data-state-on-change-wired even without other attrs (map is empty)', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-on-change-wired', '')
    expect(getStateAttrs(el)).toEqual({})
  })
})

describe('getStateAttrs — value parsing', () => {
  it('parses a valid JSON payload (data-state-on-click)', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-on-click', JSON.stringify({ id: 'a.b', beArgs: {} }))
    expect(getStateAttrs(el)['data-state-on-click']).toEqual({ id: 'a.b', beArgs: {} })
  })

  it('returns the raw string when JSON parsing fails', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-text', 'home.sum')  // not valid JSON
    expect(getStateAttrs(el)['data-state-text']).toBe('home.sum')
  })

  it('handles data-state-on-click with invalid JSON as raw string (defensive)', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-on-click', 'not-json')
    // Invalid JSON → falls back to raw string
    expect(getStateAttrs(el)['data-state-on-click']).toBe('not-json')
  })

  it('handles empty attribute values (empty string parsed as non-JSON)', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-text', '')
    // Empty string → JSON.parse('') throws → falls back to raw string ''
    expect(getStateAttrs(el)['data-state-text']).toBe('')
  })
})

describe('getStateAttrs — defensive null guard', () => {
  it('skips a name when getAttribute returns null (attribute removed between calls)', () => {
    // Simulate a race: getAttributeNames reports an attribute that vanished
    // before getAttribute can read it (e.g. another code path removed it).
    // The `if (raw === null) continue` guard prevents storing a null entry.
    const fakeEl = {
      getAttributeNames: () => ['data-state-text', 'class'],
      getAttribute: (name: string) => (name === 'class' ? 'x' : null),
    } as unknown as Element

    const attrs = getStateAttrs(fakeEl)

    // No entry added for data-state-text — the null was skipped
    expect(attrs).toEqual({})
  })

  it('continues processing subsequent attributes after skipping a null one', () => {
    const fakeEl = {
      getAttributeNames: () => ['data-state-text', 'data-state-model'],
      getAttribute: (name: string) =>
        name === 'data-state-text' ? null : 'home.num1',
    } as unknown as Element

    const attrs = getStateAttrs(fakeEl)

    // data-state-text was skipped; data-state-model was collected
    expect(attrs).toEqual({ 'data-state-model': 'home.num1' })
  })
})
