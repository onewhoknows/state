// @vitest-environment jsdom
// src/runtime/wire/wireEach/cloneTemplateRow.test.ts

import { describe, it, expect } from 'vitest'
import { cloneTemplateRow } from './cloneTemplateRow.ts'

describe('cloneTemplateRow', () => {
  it('clones template content and substitutes __KEY__ in top-level element', () => {
    const template = document.createElement('template')
    template.innerHTML = `<div data-each-row="__KEY__"><span data-state-text="__row__:__KEY__:name"></span></div>`

    const elements = cloneTemplateRow(template, 'abc')

    expect(elements).toHaveLength(1)
    expect(elements[0]!.getAttribute('data-each-row')).toBe('abc')
    const span = elements[0]!.querySelector('span')!
    expect(span.getAttribute('data-state-text')).toBe('__row__:abc:name')
  })

  it('handles template with multiple top-level elements (fragment rows)', () => {
    const template = document.createElement('template')
    template.innerHTML = `<dt data-each-row="__KEY__">name</dt><dd data-each-row="__KEY__">value</dd>`

    const elements = cloneTemplateRow(template, 'x')

    expect(elements).toHaveLength(2)
    expect(elements[0]!.getAttribute('data-each-row')).toBe('x')
    expect(elements[1]!.getAttribute('data-each-row')).toBe('x')
  })

  it('returns empty array for empty template', () => {
    const template = document.createElement('template')
    template.innerHTML = ''

    const elements = cloneTemplateRow(template, 'abc')
    expect(elements).toEqual([])
  })

  it('substitutes __KEY__ in deeply nested descendants', () => {
    const template = document.createElement('template')
    template.innerHTML = `<div data-each-row="__KEY__"><section><span data-state-text="__row__:__KEY__:name"></span></section></div>`

    const elements = cloneTemplateRow(template, 'z')

    const span = elements[0]!.querySelector('span')!
    expect(span.getAttribute('data-state-text')).toBe('__row__:z:name')
  })

  it('returns cloned elements as a new tree (not the original)', () => {
    const template = document.createElement('template')
    template.innerHTML = `<div data-each-row="__KEY__"></div>`

    const elements = cloneTemplateRow(template, 'abc')
    // The template content is still untouched
    const templateContent = template.content.querySelector('[data-each-row]')
    expect(templateContent!.getAttribute('data-each-row')).toBe('__KEY__')
  })

  it('handles text-only template (no element children)', () => {
    const template = document.createElement('template')
    template.innerHTML = 'just text'

    const elements = cloneTemplateRow(template, 'abc')
    expect(elements).toEqual([])
  })
})
