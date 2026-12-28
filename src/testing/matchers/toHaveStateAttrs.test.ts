// @vitest-environment jsdom
// src/testing/matchers/toHaveStateAttrs.test.ts

import { describe, it, expect } from 'vitest'
import '../vitest.ts'
import type { ActionRef, StateRef } from '../../types.ts'

function action(id: string): ActionRef {
  return Object.assign(() => { }, { __kind: 'action' as const, __id: id })
}

function state(id: string): StateRef {
  return { __id: id }
}

function vnode(tag: string, props: Record<string, unknown>): any {
  return { tag, props, children: [] }
}

describe('toHaveStateAttrs — pass cases', () => {
  it('matches a single state attr', () => {
    const node = vnode('span', { 'data-state-text': 'home.sum' })
    expect(node).toHaveStateAttrs({ 'data-state-text': 'home.sum' })
  })

  it('matches multiple state attrs together', () => {
    const node = vnode('button', {
      'data-state-on-click': JSON.stringify({ id: 'home.save', beArgs: {} }),
      'data-state-text': 'home.label',
    })
    expect(node).toHaveStateAttrs({
      'data-state-on-click': { id: 'home.save' },
      'data-state-text': 'home.label',
    })
  })

  it('matches state attrs and ignores non-state attrs (class, id)', () => {
    const node = vnode('button', {
      class: 'calc-btn',
      id: 'submit',
      'data-state-on-click': JSON.stringify({ id: 'home.save', beArgs: {} }),
    })
    expect(node).toHaveStateAttrs({
      'data-state-on-click': { id: 'home.save' },
    })
  })

  it('matches json-payload attrs as parsed objects', () => {
    const node = vnode('div', {
      'data-state-on-change': JSON.stringify({ id: 'calc.title', beArgs: { prefix: 'Total:' } }),
    })
    expect(node).toHaveStateAttrs({
      'data-state-on-change': { id: 'calc.title', beArgs: { prefix: 'Total:' } },
    })
  })

  it('matches json-payload attrs with partial object (extra keys in actual ignored)', () => {
    const node = vnode('div', {
      'data-state-on-change': JSON.stringify({ id: 'calc.title', beArgs: { prefix: 'Total:' } }),
    })
    expect(node).toHaveStateAttrs({
      'data-state-on-change': { id: 'calc.title' },
    })
  })

  it('matches per-row each-item attrs', () => {
    const node = vnode('div', {
      'data-each-item': 'a',
      'data-state-text': '__each-item__:a:name',
    })
    expect(node).toHaveStateAttrs({
      'data-each-item': 'a',
      'data-state-text': '__each-item__:a:name',
    })
  })

  it('matches with asymmetric matcher (objectContaining)', () => {
    const node = vnode('button', {
      'data-state-on-click': JSON.stringify({ id: 'home.save', beArgs: {} }),
      'data-state-text': 'home.label',
    })
    expect(node).toHaveStateAttrs(expect.objectContaining({
      'data-state-text': 'home.label',
    }))
  })
})

describe('toHaveStateAttrs — fail cases', () => {
  it('fails when an expected key is absent (even with empty-object wildcard)', () => {
    const node = vnode('button', { 'data-state-text': 'home.label' })
    // Expected key 'data-state-on-click' is missing — presence check fails
    expect(() => expect(node).toHaveStateAttrs({ 'data-state-on-click': {} }))
      .toThrow(/expected element to have state attribute "data-state-on-click"/)
  })

  it('fails when an expected key has a mismatched value', () => {
    const node = vnode('span', { 'data-state-text': 'home.sum' })
    expect(() => expect(node).toHaveStateAttrs({ 'data-state-text': 'home.other' }))
      .toThrow(/state attrs to match/)
  })

  it('fails when expected has more keys than the node carries', () => {
    const node = vnode('span', { 'data-state-text': 'home.sum' })
    expect(() => expect(node).toHaveStateAttrs({
      'data-state-text': 'home.sum',
      'data-state-model': 'home.num1',
    })).toThrow(/state attribute "data-state-model"/)
  })

  it('fails when a payload attr mismatches internally', () => {
    const node = vnode('button', {
      'data-state-on-click': JSON.stringify({ id: 'home.save', beArgs: { x: 1 } }),
    })
    expect(() => expect(node).toHaveStateAttrs({
      'data-state-on-click': { id: 'home.save', beArgs: { x: 2 } },
    })).toThrow(/state attrs to match/)
  })
})

describe('toHaveStateAttrs — negated assertions', () => {
  it('.not.toHaveStateAttrs passes when a key is absent (the key use case)', () => {
    // Common pattern: assert a node does NOT have a specific binding
    const node = vnode('button', { 'data-state-text': 'home.label' })
    expect(node).not.toHaveStateAttrs({ 'data-state-on-blur': {} })
  })

  it('.not.toHaveStateAttrs passes when a value differs', () => {
    const node = vnode('span', { 'data-state-text': 'home.sum' })
    expect(node).not.toHaveStateAttrs({ 'data-state-text': 'home.other' })
  })

  it('.not.toHaveStateAttrs fails when all keys match', () => {
    const node = vnode('span', { 'data-state-text': 'home.sum' })
    expect(() => expect(node).not.toHaveStateAttrs({ 'data-state-text': 'home.sum' }))
      .toThrow(/NOT to have state attrs/)
  })
})

describe('toHaveStateAttrs — DOM element input', () => {
  it('works with a real DOM element', () => {
    const el = document.createElement('span')
    el.setAttribute('data-state-text', 'home.sum')
    expect(el).toHaveStateAttrs({ 'data-state-text': 'home.sum' })
  })

  it('ignores data-state-wired marker on real elements', () => {
    const el = document.createElement('span')
    el.setAttribute('data-state-text', 'home.sum')
    el.setAttribute('data-state-wired', '')  // added by wireElement
    // The wired marker is implementation detail — getStateAttrs excludes it,
    // so a partial match ignoring it still passes
    expect(el).toHaveStateAttrs({ 'data-state-text': 'home.sum' })
  })

  it('ignores data-state-on-change-wired marker', () => {
    const el = document.createElement('div')
    el.setAttribute('data-state-on-change', JSON.stringify({ id: 'calc.title' }))
    el.setAttribute('data-state-on-change-wired', '')
    expect(el).toHaveStateAttrs({
      'data-state-on-change': { id: 'calc.title' },
    })
  })
})
