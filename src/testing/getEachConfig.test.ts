// @vitest-environment jsdom
// src/testing/getEachConfig.test.ts

import { describe, it, expect } from 'vitest'
import { getEachConfig } from './getEachConfig.ts'

describe('getEachConfig — both attributes present', () => {
  it('reads both list and key from an Element', () => {
    const el = document.createElement('ul')
    el.setAttribute('data-state-each', 'calculator.calculations')
    el.setAttribute('data-state-key', 'id')
    expect(getEachConfig(el)).toEqual({
      list: 'calculator.calculations',
      key: 'id',
    })
  })

  it('reads a different key field name', () => {
    const el = document.createElement('ul')
    el.setAttribute('data-state-each', 'home.rows')
    el.setAttribute('data-state-key', 'uuid')
    expect(getEachConfig(el)).toEqual({
      list: 'home.rows',
      key: 'uuid',
    })
  })

  it('returns empty strings when both attributes are present but empty', () => {
    // `getAttribute` returns '' (not null) for present-but-empty — the
    // `=== null` guard treats empty strings as "present" so both flow through.
    const el = document.createElement('ul')
    el.setAttribute('data-state-each', '')
    el.setAttribute('data-state-key', '')
    expect(getEachConfig(el)).toEqual({ list: '', key: '' })
  })

  it('does not JSON-parse the values (returns raw strings)', () => {
    // Unlike payload getters (getOnEvent, getSetAttribute), these hold
    // signal-id and key-name strings — not JSON. `"home.rows"` stays as-is.
    const el = document.createElement('ul')
    el.setAttribute('data-state-each', '"home.rows"')
    el.setAttribute('data-state-key', '"id"')
    expect(getEachConfig(el)).toEqual({
      list: '"home.rows"',
      key: '"id"',
    })
  })
})

describe('getEachConfig — missing attributes', () => {
  it('returns null when data-state-each is missing (list null)', () => {
    const el = document.createElement('ul')
    el.setAttribute('data-state-key', 'id')
    expect(getEachConfig(el)).toBeNull()
  })

  it('returns null when data-state-key is missing (key null)', () => {
    const el = document.createElement('ul')
    el.setAttribute('data-state-each', 'home.rows')
    expect(getEachConfig(el)).toBeNull()
  })

  it('returns null when both attributes are missing', () => {
    const el = document.createElement('ul')
    expect(getEachConfig(el)).toBeNull()
  })

  it('returns null for a bare empty Element', () => {
    expect(getEachConfig(document.createElement('div'))).toBeNull()
  })
})

describe('getEachConfig — specificity', () => {
  it('ignores other state attributes on the same element', () => {
    const el = document.createElement('ul')
    el.setAttribute('data-state-each', 'home.rows')
    el.setAttribute('data-state-key', 'id')
    el.setAttribute('data-state-text', 'home.sum')
    el.setAttribute('data-state-wired', '')

    expect(getEachConfig(el)).toEqual({
      list: 'home.rows',
      key: 'id',
    })
  })
})
