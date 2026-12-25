// src/be/parseEachFieldId.test.ts

import { describe, it, expect } from 'vitest'
import { parseEachFieldId, isRowFieldId, EACH_FIELD_PREFIX } from './parseEachFieldId.ts'

describe('parseEachFieldId', () => {
  it('parses a string key + field', () => {
    expect(parseEachFieldId('__each-item__:abc:sum')).toEqual({ keyValue: 'abc', field: 'sum' })
  })

  it('parses a numeric-looking key', () => {
    expect(parseEachFieldId('__each-item__:42:name')).toEqual({ keyValue: '42', field: 'name' })
  })

  it('parses a key with embedded colons (uses last colon)', () => {
    expect(parseEachFieldId('__each-item__:a:b:sum')).toEqual({ keyValue: 'a:b', field: 'sum' })
  })

  it('parses a key with multiple colons', () => {
    expect(parseEachFieldId('__each-item__:a:b:c:d:value')).toEqual({ keyValue: 'a:b:c:d', field: 'value' })
  })

  it('parses the __KEY__ template placeholder key', () => {
    expect(parseEachFieldId('__each-item__:__KEY__:sum')).toEqual({ keyValue: '__KEY__', field: 'sum' })
  })

  it('parses a UUID-style key', () => {
    const uuid = '550e8400-e29b-41d4-a716-446655440000'
    expect(parseEachFieldId(`__each-item__:${uuid}:id`)).toEqual({ keyValue: uuid, field: 'id' })
  })

  it('returns null for non-row-field ids', () => {
    expect(parseEachFieldId('calculator.sum')).toBeNull()
    expect(parseEachFieldId('home.num1')).toBeNull()
    expect(parseEachFieldId('enum.types')).toBeNull()
  })

  it('returns null for missing field (trailing colon)', () => {
    expect(parseEachFieldId('__each-item__:abc:')).toBeNull()
  })

  it('returns null for empty keyValue (leading colon after prefix)', () => {
    expect(parseEachFieldId('__each-item__::sum')).toBeNull()
  })

  it('returns null for malformed (no field separator)', () => {
    expect(parseEachFieldId('__each-item__:abc')).toBeNull()
  })

  it('returns null for empty string', () => {
    expect(parseEachFieldId('')).toBeNull()
  })

  it('returns null for bare prefix', () => {
    expect(parseEachFieldId('__each-item__:')).toBeNull()
  })

  it('returns null for text that contains the prefix but not at start', () => {
    expect(parseEachFieldId('not__each-item__:abc:sum')).toBeNull()
  })
})

describe('isRowFieldId', () => {
  it('true for valid row-field ids', () => {
    expect(isRowFieldId('__each-item__:abc:sum')).toBe(true)
  })

  it('true for malformed but prefixed ids (prefix check only)', () => {
    expect(isRowFieldId('__each-item__:')).toBe(true)
    expect(isRowFieldId('__each-item__:abc')).toBe(true)
    expect(isRowFieldId('__each-item__:')).toBe(true)
  })

  it('false for non-row-field ids', () => {
    expect(isRowFieldId('calculator.sum')).toBe(false)
    expect(isRowFieldId('home.num1')).toBe(false)
  })

  it('false for empty string', () => {
    expect(isRowFieldId('')).toBe(false)
  })

  it('false for prefix not at start', () => {
    expect(isRowFieldId('not__each-item__:abc:sum')).toBe(false)
  })
})

describe('EACH_FIELD_PREFIX', () => {
  it('is the expected prefix', () => {
    expect(EACH_FIELD_PREFIX).toBe('__each-item__:')
  })
})
