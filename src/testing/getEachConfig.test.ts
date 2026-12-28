// @vitest-environment jsdom
// src/testing/getEachConfig.test.ts

import { describe, it, expect } from 'vitest'
import { getEachConfig } from './getEachConfig.ts'

describe('getEachConfig — vnode input', () => {
  it('reads both list and key from a wrapper vnode', () => {
    const vnode: any = {
      tag: 'ul',
      props: {
        'data-state-each': 'calculator.calculations',
        'data-state-key': 'id',
      },
      children: [],
    }
    expect(getEachConfig(vnode)).toEqual({
      list: 'calculator.calculations',
      key: 'id',
    })
  })

  it('reads a different key field name', () => {
    const vnode: any = {
      tag: 'ul',
      props: {
        'data-state-each': 'home.rows',
        'data-state-key': 'uuid',
      },
      children: [],
    }
    expect(getEachConfig(vnode)).toEqual({
      list: 'home.rows',
      key: 'uuid',
    })
  })

  it('returns null when data-state-each is missing', () => {
    const vnode: any = {
      tag: 'ul',
      props: { 'data-state-key': 'id' },
      children: [],
    }
    expect(getEachConfig(vnode)).toBeNull()
  })

  it('returns null when data-state-key is missing', () => {
    const vnode: any = {
      tag: 'ul',
      props: { 'data-state-each': 'home.rows' },
      children: [],
    }
    expect(getEachConfig(vnode)).toBeNull()
  })

  it('returns null when both attributes are missing', () => {
    const vnode: any = { tag: 'ul', props: {}, children: [] }
    expect(getEachConfig(vnode)).toBeNull()
  })

  it('returns null when a prop value is a non-string', () => {
    const vnode: any = {
      tag: 'ul',
      props: {
        'data-state-each': 42,
        'data-state-key': 'id',
      },
      children: [],
    }
    expect(getEachConfig(vnode)).toBeNull()
  })
})

describe('getEachConfig — DOM element input', () => {
  it('reads both list and key from an Element', () => {
    const el = document.createElement('ul')
    el.setAttribute('data-state-each', 'calculator.calculations')
    el.setAttribute('data-state-key', 'id')
    expect(getEachConfig(el)).toEqual({
      list: 'calculator.calculations',
      key: 'id',
    })
  })

  it('returns null when data-state-each is missing', () => {
    const el = document.createElement('ul')
    el.setAttribute('data-state-key', 'id')
    expect(getEachConfig(el)).toBeNull()
  })

  it('returns null when data-state-key is missing', () => {
    const el = document.createElement('ul')
    el.setAttribute('data-state-each', 'home.rows')
    expect(getEachConfig(el)).toBeNull()
  })

  it('returns null when both attributes are missing', () => {
    const el = document.createElement('ul')
    expect(getEachConfig(el)).toBeNull()
  })
})

describe('getEachConfig — value forms', () => {
  it('returns the raw string values (does not parse them as JSON)', () => {
    // Unlike payload getters (getOnEvent, getSetAttribute), these hold
    // signal-id and key-name strings — not JSON. `"home.rows"` stays as-is.
    const vnode: any = {
      tag: 'ul',
      props: {
        'data-state-each': '"home.rows"',
        'data-state-key': '"id"',
      },
      children: [],
    }
    expect(getEachConfig(vnode)).toEqual({
      list: '"home.rows"',
      key: '"id"',
    })
  })

  it('returns empty strings when both attributes are present but empty', () => {
    const vnode: any = {
      tag: 'ul',
      props: {
        'data-state-each': '',
        'data-state-key': '',
      },
      children: [],
    }
    // Empty strings are valid — both attributes ARE present. The guard is
    // `list === null || key === null`, so empty string passes through.
    expect(getEachConfig(vnode)).toEqual({ list: '', key: '' })
  })

  it('returns null on a vnode missing the props field entirely', () => {
    const vnode: any = { tag: 'ul', children: [] }
    expect(getEachConfig(vnode)).toBeNull()
  })
})
