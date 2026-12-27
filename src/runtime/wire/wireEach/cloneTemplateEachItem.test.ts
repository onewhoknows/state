// @vitest-environment jsdom
// src/runtime/wire/wireEach/cloneTemplateEachItem.test.ts

import { describe, it, expect } from 'vitest'
import { cloneTemplateEachItem } from './cloneTemplateEachItem.ts'

describe('cloneTemplateEachItem', () => {
  it('clones template content and substitutes __KEY__ in top-level element', () => {
    const template = document.createElement('template')
    template.innerHTML = `<div data-each-item="__KEY__"><span data-state-text="__each-item__:__KEY__:name"></span></div>`

    const elements = cloneTemplateEachItem(template, 'abc')

    expect(elements).toHaveLength(1)
    expect(elements[0]!.getAttribute('data-each-item')).toBe('abc')
    const span = elements[0]!.querySelector('span')!
    expect(span.getAttribute('data-state-text')).toBe('__each-item__:abc:name')
  })

  it('handles template with multiple top-level elements (fragment children)', () => {
    const template = document.createElement('template')
    template.innerHTML = `<dt data-each-item="__KEY__">name</dt><dd data-each-item="__KEY__">value</dd>`

    const elements = cloneTemplateEachItem(template, 'x')

    expect(elements).toHaveLength(2)
    expect(elements[0]!.getAttribute('data-each-item')).toBe('x')
    expect(elements[1]!.getAttribute('data-each-item')).toBe('x')
  })

  it('returns empty array for empty template', () => {
    const template = document.createElement('template')
    template.innerHTML = ''

    const elements = cloneTemplateEachItem(template, 'abc')
    expect(elements).toEqual([])
  })

  it('substitutes __KEY__ in deeply nested descendants', () => {
    const template = document.createElement('template')
    template.innerHTML = `<div data-each-item="__KEY__"><section><span data-state-text="__each-item__:__KEY__:name"></span></section></div>`

    const elements = cloneTemplateEachItem(template, 'z')

    const span = elements[0]!.querySelector('span')!
    expect(span.getAttribute('data-state-text')).toBe('__each-item__:z:name')
  })

  it('returns cloned elements as a new tree (not the original)', () => {
    const template = document.createElement('template')
    template.innerHTML = `<div data-each-item="__KEY__"></div>`

    const elements = cloneTemplateEachItem(template, 'abc')
    // The template content is still untouched
    const templateContent = template.content.querySelector('[data-each-item]')
    expect(templateContent!.getAttribute('data-each-item')).toBe('__KEY__')
  })

  it('handles text-only template (no element children)', () => {
    const template = document.createElement('template')
    template.innerHTML = 'just text'

    const elements = cloneTemplateEachItem(template, 'abc')
    expect(elements).toEqual([])
  })
})
