// @vitest-environment jsdom
// src/testing/getSetSignal.test.ts

import { describe, it, expect } from 'vitest'
import { getSetSignal } from './getSetSignal.ts'

describe('getSetSignal — Element input', () => {
  it('reads the attribute named data-state-set-<id>', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-set-home.num1', '"initial"')
    expect(getSetSignal(el, 'home.num1')).toBe('initial')
  })

  it('parses numeric JSON values', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-set-home.count', '42')
    expect(getSetSignal(el, 'home.count')).toBe(42)
  })

  it('parses boolean JSON values', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-set-home.flag', 'true')
    expect(getSetSignal(el, 'home.flag')).toBe(true)
  })

  it('parses null JSON values', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-set-home.empty', 'null')
    expect(getSetSignal(el, 'home.empty')).toBeNull()
  })

  it('parses object JSON values', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-set-home.form', '{"name":"Alice","age":30}')
    expect(getSetSignal(el, 'home.form')).toEqual({ name: 'Alice', age: 30 })
  })

  it('parses array JSON values', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-set-home.items', '[1,2,3]')
    expect(getSetSignal(el, 'home.items')).toEqual([1, 2, 3])
  })

  it('returns the raw string when the value is not valid JSON', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-set-home.raw', 'not-json-text')
    expect(getSetSignal(el, 'home.raw')).toBe('not-json-text')
  })

  it('returns null when the attribute is absent', () => {
    const el = document.createElement('div')
    expect(getSetSignal(el, 'home.num1')).toBeNull()
  })

  it('returns null for a different signal id than the one present', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-set-home.a', '"x"')
    expect(getSetSignal(el, 'home.b')).toBeNull()
  })
})

describe('getSetSignal — id variations', () => {
  it('handles ids with hyphens', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-set-home-page.title', '"Welcome"')
    expect(getSetSignal(el, 'home-page.title')).toBe('Welcome')
  })

  it('handles ids with dots (nested keys)', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-set-calculator.num1', '"5"')
    expect(getSetSignal(el, 'calculator.num1')).toBe('5')
  })

  it('handles an empty signal id when attribute is empty-string suffixed', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-set-', '"x"')
    expect(getSetSignal(el, '')).toBe('x')
  })
})

describe('getSetSignal — JSON edge cases', () => {
  it('returns the raw string for an empty attribute (JSON.parse throws)', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-set-home.empty', '')
    expect(getSetSignal(el, 'home.empty')).toBe('')
  })

  it('parses escaped-quote JSON strings', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-set-home.msg', '"hello\\"world"')
    expect(getSetSignal(el, 'home.msg')).toBe('hello"world')
  })

  it('parses nested object JSON values', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-set-home.config', '{"nested":{"deep":true}}')
    expect(getSetSignal(el, 'home.config')).toEqual({ nested: { deep: true } })
  })
})
