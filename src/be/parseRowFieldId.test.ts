// src/be/parseRowFieldId.test.ts

import { describe, it, expect } from 'vitest'
import { parseRowFieldId, isRowFieldId, ROW_FIELD_PREFIX } from './parseRowFieldId.ts'

describe('parseRowFieldId', () => {
  it('parses a string key + field', () => {
    expect(parseRowFieldId('__row__:abc:sum')).toEqual({ keyValue: 'abc', field: 'sum' })
  })

  it('parses a numeric-looking key', () => {
    expect(parseRowFieldId('__row__:42:name')).toEqual({ keyValue: '42', field: 'name' })
  })

  it('parses a key with embedded colons (uses last colon)', () => {
    expect(parseRowFieldId('__row__:a:b:sum')).toEqual({ keyValue: 'a:b', field: 'sum' })
  })

  it('parses a key with multiple colons', () => {
    expect(parseRowFieldId('__row__:a:b:c:d:value')).toEqual({ keyValue: 'a:b:c:d', field: 'value' })
  })

  it('parses the __KEY__ template placeholder key', () => {
    expect(parseRowFieldId('__row__:__KEY__:sum')).toEqual({ keyValue: '__KEY__', field: 'sum' })
  })

  it('parses a UUID-style key', () => {
    const uuid = '550e8400-e29b-41d4-a716-446655440000'
    expect(parseRowFieldId(`__row__:${uuid}:id`)).toEqual({ keyValue: uuid, field: 'id' })
  })

  it('returns null for non-row-field ids', () => {
    expect(parseRowFieldId('calculator.sum')).toBeNull()
    expect(parseRowFieldId('home.num1')).toBeNull()
    expect(parseRowFieldId('enum.types')).toBeNull()
  })

  it('returns null for missing field (trailing colon)', () => {
    expect(parseRowFieldId('__row__:abc:')).toBeNull()
  })

  it('returns null for empty keyValue (leading colon after prefix)', () => {
    expect(parseRowFieldId('__row__::sum')).toBeNull()
  })

  it('returns null for malformed (no field separator)', () => {
    expect(parseRowFieldId('__row__:abc')).toBeNull()
  })

  it('returns null for empty string', () => {
    expect(parseRowFieldId('')).toBeNull()
  })

  it('returns null for bare prefix', () => {
    expect(parseRowFieldId('__row__:')).toBeNull()
  })

  it('returns null for text that contains the prefix but not at start', () => {
    expect(parseRowFieldId('not__row__:abc:sum')).toBeNull()
  })
})

describe('isRowFieldId', () => {
  it('true for valid row-field ids', () => {
    expect(isRowFieldId('__row__:abc:sum')).toBe(true)
  })

  it('true for malformed but prefixed ids (prefix check only)', () => {
    expect(isRowFieldId('__row__:')).toBe(true)
    expect(isRowFieldId('__row__:abc')).toBe(true)
    expect(isRowFieldId('__row__:')).toBe(true)
  })

  it('false for non-row-field ids', () => {
    expect(isRowFieldId('calculator.sum')).toBe(false)
    expect(isRowFieldId('home.num1')).toBe(false)
  })

  it('false for empty string', () => {
    expect(isRowFieldId('')).toBe(false)
  })

  it('false for prefix not at start', () => {
    expect(isRowFieldId('not__row__:abc:sum')).toBe(false)
  })
})

describe('ROW_FIELD_PREFIX', () => {
  it('is the expected prefix', () => {
    expect(ROW_FIELD_PREFIX).toBe('__row__:')
  })
})
