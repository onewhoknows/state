// @vitest-environment jsdom
// src/runtime/wire/wireEach/findTemplateInChildren.test.ts

import { describe, it, expect, beforeEach } from 'vitest'
import { findTemplateInChildren } from './findTemplateInChildren.ts'

beforeEach(() => {
  document.body.innerHTML = ''
})

describe('findTemplateInChildren', () => {
  it('finds a direct template child with data-each-template', () => {
    const wrapper = document.createElement('div')
    const template = document.createElement('template')
    template.setAttribute('data-each-template', '')
    wrapper.appendChild(template)

    expect(findTemplateInChildren(wrapper)).toBe(template)
  })

  it('returns null when no template exists', () => {
    const wrapper = document.createElement('div')
    expect(findTemplateInChildren(wrapper)).toBeNull()
  })

  it('ignores template children without data-each-template attribute', () => {
    const wrapper = document.createElement('div')
    const template = document.createElement('template')
    wrapper.appendChild(template)

    expect(findTemplateInChildren(wrapper)).toBeNull()
  })

  it('ignores nested templates (must be direct child)', () => {
    const wrapper = document.createElement('div')
    const inner = document.createElement('div')
    const template = document.createElement('template')
    template.setAttribute('data-each-template', '')
    inner.appendChild(template)
    wrapper.appendChild(inner)

    expect(findTemplateInChildren(wrapper)).toBeNull()
  })

  it('returns the first matching direct child when multiple exist', () => {
    const wrapper = document.createElement('div')
    const t1 = document.createElement('template')
    t1.setAttribute('data-each-template', '')
    const t2 = document.createElement('template')
    t2.setAttribute('data-each-template', '')
    wrapper.appendChild(t1)
    wrapper.appendChild(t2)

    expect(findTemplateInChildren(wrapper)).toBe(t1)
  })

  it('ignores non-template elements with data-each-template attribute', () => {
    const wrapper = document.createElement('div')
    const div = document.createElement('div')
    div.setAttribute('data-each-template', '')
    wrapper.appendChild(div)

    expect(findTemplateInChildren(wrapper)).toBeNull()
  })

  it('handles wrapper with no children', () => {
    const wrapper = document.createElement('div')
    expect(findTemplateInChildren(wrapper)).toBeNull()
  })
})
