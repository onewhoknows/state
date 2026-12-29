// @vitest-environment jsdom
// src/testing/getEachTemplate.test.ts

import { describe, it, expect } from 'vitest'
import { getEachTemplate } from './getEachTemplate.ts'

describe('getEachTemplate — direct template child', () => {
  it('finds a template child with data-each-template', () => {
    const wrapper = document.createElement('ul')
    const template = document.createElement('template')
    template.setAttribute('data-each-template', '')
    wrapper.appendChild(template)

    expect(getEachTemplate(wrapper)).toBe(template)
  })

  it('finds the first template when multiple are present', () => {
    const wrapper = document.createElement('div')
    const t1 = document.createElement('template')
    t1.setAttribute('data-each-template', '')
    t1.setAttribute('data-first', '')
    const t2 = document.createElement('template')
    t2.setAttribute('data-each-template', '')
    wrapper.append(t1, t2)

    expect(getEachTemplate(wrapper)).toBe(t1)
  })
})

describe('getEachTemplate — nested template descendant', () => {
  it('finds a template descendant (not a direct child)', () => {
    const wrapper = document.createElement('div')
    const inner = document.createElement('div')
    const template = document.createElement('template')
    template.setAttribute('data-each-template', '')
    inner.appendChild(template)
    wrapper.appendChild(inner)

    expect(getEachTemplate(wrapper)).toBe(template)
  })

  it('finds a deeply nested template (multiple levels down)', () => {
    const wrapper = document.createElement('ul')
    const li = document.createElement('li')
    const div = document.createElement('div')
    const template = document.createElement('template')
    template.setAttribute('data-each-template', '')
    div.appendChild(template)
    li.appendChild(div)
    wrapper.appendChild(li)

    expect(getEachTemplate(wrapper)).toBe(template)
  })
})

describe('getEachTemplate — null results', () => {
  it('returns null when no template is present', () => {
    const wrapper = document.createElement('ul')
    wrapper.appendChild(document.createElement('li'))
    expect(getEachTemplate(wrapper)).toBeNull()
  })

  it('returns null for a template without the data-each-template attribute', () => {
    const wrapper = document.createElement('div')
    const template = document.createElement('template')
    wrapper.appendChild(template)
    expect(getEachTemplate(wrapper)).toBeNull()
  })

  it('returns null for an empty Element', () => {
    expect(getEachTemplate(document.createElement('div'))).toBeNull()
  })

  it('returns null when a div (not template) has data-each-template', () => {
    const wrapper = document.createElement('div')
    const div = document.createElement('div')
    div.setAttribute('data-each-template', '')
    wrapper.appendChild(div)
    // Only <template data-each-template> is a valid each template
    expect(getEachTemplate(wrapper)).toBeNull()
  })
})

describe('getEachTemplate — specificity', () => {
  it('matches a template with extra attributes', () => {
    const wrapper = document.createElement('div')
    const template = document.createElement('template')
    template.setAttribute('data-each-template', '')
    template.setAttribute('data-other', 'ignored')
    wrapper.appendChild(template)

    expect(getEachTemplate(wrapper)).toBe(template)
  })

  it('ignores elements with different data-* attributes', () => {
    const wrapper = document.createElement('div')
    const el = document.createElement('div')
    el.setAttribute('data-other-template', '')
    wrapper.appendChild(el)
    expect(getEachTemplate(wrapper)).toBeNull()
  })
})
