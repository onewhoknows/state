// @vitest-environment jsdom
// src/testing/matchers/toHaveStateAttrs.test.ts

import { describe, it, expect } from 'vitest'
import '../vitest.ts'
import type { ActionRef } from '../../types.ts'

function makeEl(tag: string, props: Record<string, string> = {}): Element {
  const el = document.createElement(tag)
  for (const [k, v] of Object.entries(props)) el.setAttribute(k, v)
  return el
}

function action(id: string): ActionRef {
  return Object.assign(() => { }, { __kind: 'action' as const, __id: id })
}

describe('toHaveStateAttrs — pass cases', () => {
  it('matches a single state attr', () => {
    const el = makeEl('span', { 'data-state-text': 'home.sum' })
    expect(el).toHaveStateAttrs({ 'data-state-text': 'home.sum' })
  })

  it('matches multiple state attrs together', () => {
    const el = makeEl('button', {
      'data-state-on-click': JSON.stringify({ id: 'home.save', beArgs: {} }),
      'data-state-text': 'home.label',
    })
    expect(el).toHaveStateAttrs({
      'data-state-on-click': { id: 'home.save' },
      'data-state-text': 'home.label',
    })
  })

  it('matches state attrs and ignores non-state attrs (class, id)', () => {
    const el = makeEl('button', {
      class: 'calc-btn',
      id: 'submit',
      'data-state-on-click': JSON.stringify({ id: 'home.save', beArgs: {} }),
    })
    expect(el).toHaveStateAttrs({
      'data-state-on-click': { id: 'home.save' },
    })
  })

  it('matches json-payload attrs as parsed objects', () => {
    const el = makeEl('div', {
      'data-state-on-change': JSON.stringify({ id: 'calc.title', beArgs: { prefix: 'Total:' } }),
    })
    expect(el).toHaveStateAttrs({
      'data-state-on-change': { id: 'calc.title', beArgs: { prefix: 'Total:' } },
    })
  })

  it('matches json-payload attrs with partial object (extra keys in actual ignored)', () => {
    const el = makeEl('div', {
      'data-state-on-change': JSON.stringify({ id: 'calc.title', beArgs: { prefix: 'Total:' } }),
    })
    expect(el).toHaveStateAttrs({
      'data-state-on-change': { id: 'calc.title' },
    })
  })

  it('matches per-row each-item attrs', () => {
    const el = makeEl('div', {
      'data-each-item': 'a',
      'data-state-text': '__each-item__:a:name',
    })
    expect(el).toHaveStateAttrs({
      'data-each-item': 'a',
      'data-state-text': '__each-item__:a:name',
    })
  })

  it('matches nested ActionRef inside payload', () => {
    // matchesPayload handles ActionRef recursion — pass the action directly
    const el = makeEl('button', {
      'data-state-on-click': JSON.stringify({ id: 'home.save', beArgs: {} }),
    })
    expect(el).toHaveStateAttrs({
      'data-state-on-click': { id: action('home.save') },
    })
  })

  it('matches with asymmetric matcher (objectContaining)', () => {
    const el = makeEl('button', {
      'data-state-on-click': JSON.stringify({ id: 'home.save', beArgs: {} }),
      'data-state-text': 'home.label',
    })
    expect(el).toHaveStateAttrs(expect.objectContaining({
      'data-state-text': 'home.label',
    }))
  })
})

describe('toHaveStateAttrs — fail cases', () => {
  it('fails when an expected key is absent (even with empty-object wildcard)', () => {
    const el = makeEl('button', { 'data-state-text': 'home.label' })
    expect(() => expect(el).toHaveStateAttrs({ 'data-state-on-click': {} }))
      .toThrow(/expected element to have state attribute "data-state-on-click"/)
  })

  it('fails when an expected key has a mismatched value', () => {
    const el = makeEl('span', { 'data-state-text': 'home.sum' })
    expect(() => expect(el).toHaveStateAttrs({ 'data-state-text': 'home.other' }))
      .toThrow(/state attrs to match/)
  })

  it('fails when expected has more keys than the node carries', () => {
    const el = makeEl('span', { 'data-state-text': 'home.sum' })
    expect(() => expect(el).toHaveStateAttrs({
      'data-state-text': 'home.sum',
      'data-state-model': 'home.num1',
    })).toThrow(/state attribute "data-state-model"/)
  })

  it('fails when a payload attr mismatches internally', () => {
    const el = makeEl('button', {
      'data-state-on-click': JSON.stringify({ id: 'home.save', beArgs: { x: 1 } }),
    })
    expect(() => expect(el).toHaveStateAttrs({
      'data-state-on-click': { id: 'home.save', beArgs: { x: 2 } },
    })).toThrow(/state attrs to match/)
  })
})

describe('toHaveStateAttrs — negated assertions', () => {
  it('.not.toHaveStateAttrs passes when a key is absent (the key use case)', () => {
    const el = makeEl('button', { 'data-state-text': 'home.label' })
    expect(el).not.toHaveStateAttrs({ 'data-state-on-blur': {} })
  })

  it('.not.toHaveStateAttrs passes when a value differs', () => {
    const el = makeEl('span', { 'data-state-text': 'home.sum' })
    expect(el).not.toHaveStateAttrs({ 'data-state-text': 'home.other' })
  })

  it('.not.toHaveStateAttrs fails when all keys match', () => {
    const el = makeEl('span', { 'data-state-text': 'home.sum' })
    expect(() => expect(el).not.toHaveStateAttrs({ 'data-state-text': 'home.sum' }))
      .toThrow(/NOT to have state attrs/)
  })
})

describe('toHaveStateAttrs — data-state-wired marker handling', () => {
  it('excludes data-state-wired from the state attr map (assertion still matches)', () => {
    const el = makeEl('span', {
      'data-state-text': 'home.sum',
      'data-state-wired': '',
    })
    // `getStateAttrs` excludes the wired marker — the assertion only sees
    // user-declared state attributes.
    expect(el).toHaveStateAttrs({ 'data-state-text': 'home.sum' })
  })

  it('excludes data-state-on-change-wired marker too', () => {
    const el = makeEl('div', {
      'data-state-on-change': JSON.stringify({ id: 'calc.title' }),
      'data-state-on-change-wired': '',
    })
    expect(el).toHaveStateAttrs({
      'data-state-on-change': { id: 'calc.title' },
    })
  })
})
