// @vitest-environment jsdom
// src/testing/getEachTemplate.test.ts

import { describe, it, expect } from 'vitest'
import { getEachTemplate } from './getEachTemplate.ts'

describe('getEachTemplate — DOM element input', () => {
  it('finds a template child with data-each-template', () => {
    const wrapper = document.createElement('ul')
    const template = document.createElement('template')
    template.setAttribute('data-each-template', '')
    wrapper.appendChild(template)

    expect(getEachTemplate(wrapper)).toBe(template)
  })

  it('finds a template descendant (not a direct child)', () => {
    const wrapper = document.createElement('div')
    const inner = document.createElement('div')
    const template = document.createElement('template')
    template.setAttribute('data-each-template', '')
    inner.appendChild(template)
    wrapper.appendChild(inner)

    expect(getEachTemplate(wrapper)).toBe(template)
  })

  it('returns null when no template is present', () => {
    const wrapper = document.createElement('ul')
    wrapper.appendChild(document.createElement('li'))
    expect(getEachTemplate(wrapper)).toBeNull()
  })

  it('returns null for a template without the data-each-template attribute', () => {
    const wrapper = document.createElement('div')
    const template = document.createElement('template')  // no data-each-template
    wrapper.appendChild(template)
    expect(getEachTemplate(wrapper)).toBeNull()
  })

  it('returns the first template when multiple are present', () => {
    const wrapper = document.createElement('div')
    const t1 = document.createElement('template')
    t1.setAttribute('data-each-template', '')
    t1.setAttribute('data-first', '')
    const t2 = document.createElement('template')
    t2.setAttribute('data-each-template', '')
    wrapper.append(t1, t2)

    expect(getEachTemplate(wrapper)).toBe(t1)
  })

  it('returns null for an empty Element', () => {
    expect(getEachTemplate(document.createElement('div'))).toBeNull()
  })
})

describe('getEachTemplate — Vnode input', () => {
  it('finds a template child with data-each-template', () => {
    const templateVnode: any = {
      tag: 'template',
      props: { 'data-each-template': '' },
      children: [],
    }
    const wrapperVnode: any = {
      tag: 'ul',
      props: {},
      children: [templateVnode],
    }

    expect(getEachTemplate(wrapperVnode)).toBe(templateVnode)
  })

  it('finds a template grandchild via deep traversal', () => {
    const templateVnode: any = {
      tag: 'template',
      props: { 'data-each-template': '' },
      children: [],
    }
    const innerVnode: any = {
      tag: 'div',
      props: {},
      children: [templateVnode],
    }
    const wrapperVnode: any = {
      tag: 'ul',
      props: {},
      children: [innerVnode],
    }

    expect(getEachTemplate(wrapperVnode)).toBe(templateVnode)
  })

  it('returns null when no template is present', () => {
    const wrapperVnode: any = {
      tag: 'ul',
      props: {},
      children: [{ tag: 'li', props: {}, children: [] }],
    }
    expect(getEachTemplate(wrapperVnode)).toBeNull()
  })

  it('returns null for a template without data-each-template', () => {
    const wrapperVnode: any = {
      tag: 'ul',
      props: {},
      children: [{ tag: 'template', props: {}, children: [] }],
    }
    expect(getEachTemplate(wrapperVnode)).toBeNull()
  })

  it('returns null for a vnode with no children', () => {
    const wrapperVnode: any = { tag: 'ul', props: {} }
    expect(getEachTemplate(wrapperVnode)).toBeNull()
  })
})

describe('getEachTemplate — selector specificity', () => {
  it('matches only template tags (not div with the attribute)', () => {
    const wrapperVnode: any = {
      tag: 'ul',
      props: {},
      children: [
        { tag: 'div', props: { 'data-each-template': '' }, children: [] },
      ],
    }
    // Only `<template data-each-template>` matches — a <div> with the same
    // attribute is not a valid each template.
    expect(getEachTemplate(wrapperVnode)).toBeNull()
  })

  it('matches a template with extra attributes', () => {
    const wrapper = document.createElement('div')
    const template = document.createElement('template')
    template.setAttribute('data-each-template', '')
    template.setAttribute('data-other', 'ignored')
    wrapper.appendChild(template)

    expect(getEachTemplate(wrapper)).toBe(template)
  })
})
