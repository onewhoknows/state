// @vitest-environment jsdom

// src/testing/matchers/toHaveOnEvent.test.ts

import { describe, it, expect, beforeAll } from 'vitest'
import '../vitest.ts'  // register all matchers globally

function vnode(props: Record<string, unknown>): any {
  return { tag: 'button', props, children: [] }
}

beforeAll(() => {
  // vitest.ts already called expect.extend — this is just a marker that
  // matchers are registered for this file.
})

describe('toHaveOnEvent — pass cases', () => {
  it('matches with string shorthand (id only)', () => {
    const node = vnode({ 'data-state-on-click': JSON.stringify({ id: 'home.save', beArgs: {} }) })
    expect(node).toHaveOnEvent('click', 'home.save')
  })

  it('matches with object form', () => {
    const node = vnode({ 'data-state-on-click': JSON.stringify({ id: 'home.save', beArgs: {} }) })
    expect(node).toHaveOnEvent('click', { id: 'home.save' })
  })

  it('matches with partial object (id only, ignores beArgs)', () => {
    const node = vnode({ 'data-state-on-click': JSON.stringify({ id: 'home.save', beArgs: { x: 1 } }) })
    expect(node).toHaveOnEvent('click', { id: 'home.save' })
  })

  it('matches with full payload including beArgs', () => {
    const node = vnode({
      'data-state-on-click': JSON.stringify({
        id: 'home.move',
        beArgs: { way: 'up' },
      }),
    })
    expect(node).toHaveOnEvent('click', {
      id: 'home.move',
      beArgs: { way: 'up' },
    })
  })

  it('matches with options field', () => {
    const node = vnode({
      'data-state-on-click': JSON.stringify({
        id: 'home.click',
        beArgs: {},
        options: { capture: true },
      }),
    })
    expect(node).toHaveOnEvent('click', {
      id: 'home.click',
      options: { capture: true },
    })
  })

  it('matches with feEachItem: true', () => {
    const node = vnode({
      'data-state-on-click': JSON.stringify({
        id: 'home.remove',
        beArgs: {},
        feEachItem: true,
      }),
    })
    expect(node).toHaveOnEvent('click', {
      id: 'home.remove',
      feEachItem: true,
    })
  })

  it('matches with asymmetric matcher (objectContaining)', () => {
    const node = vnode({
      'data-state-on-click': JSON.stringify({
        id: 'home.save',
        beArgs: { x: 1 },
        feEachItem: true,
      }),
    })
    expect(node).toHaveOnEvent('click', expect.objectContaining({
      id: 'home.save',
      feEachItem: true,
    }))
  })
})

describe('toHaveOnEvent — fail cases', () => {
  it('fails when the attribute is absent', () => {
    const node = vnode({})
    expect(() => expect(node).toHaveOnEvent('click', 'home.save')).toThrow(/data-state-on-click/)
  })

  it('fails when the id is wrong', () => {
    const node = vnode({ 'data-state-on-click': JSON.stringify({ id: 'home.save', beArgs: {} }) })
    expect(() => expect(node).toHaveOnEvent('click', 'home.wrong')).toThrow(/onEvent/)
  })

  it('fails when beArgs mismatches', () => {
    const node = vnode({
      'data-state-on-click': JSON.stringify({ id: 'home.move', beArgs: { way: 'up' } }),
    })
    expect(() => expect(node).toHaveOnEvent('click', {
      id: 'home.move',
      beArgs: { way: 'down' },
    })).toThrow(/onEvent/)
  })

  it('fails when the event name differs from what was wired', () => {
    const node = vnode({ 'data-state-on-click': JSON.stringify({ id: 'home.save', beArgs: {} }) })
    expect(() => expect(node).toHaveOnEvent('submit', 'home.save')).toThrow(/data-state-on-submit/)
  })
})

describe('toHaveOnEvent — negated assertions', () => {
  it('.not.toHaveOnEvent with wrong id passes', () => {
    const node = vnode({ 'data-state-on-click': JSON.stringify({ id: 'home.save', beArgs: {} }) })
    expect(node).not.toHaveOnEvent('click', 'home.wrong')
  })

  it('.not.toHaveOnEvent with missing attribute passes', () => {
    const node = vnode({})
    expect(node).not.toHaveOnEvent('click', 'home.save')
  })

  it('.not.toHaveOnEvent with matching id fails (throws)', () => {
    const node = vnode({ 'data-state-on-click': JSON.stringify({ id: 'home.save', beArgs: {} }) })
    expect(() => expect(node).not.toHaveOnEvent('click', 'home.save')).toThrow(/NOT to have onEvent/)
  })
})

describe('toHaveOnEvent — DOM element input', () => {
  it('works with a real DOM element', () => {
    const el = document.createElement('button')
    el.setAttribute('data-state-on-click', JSON.stringify({ id: 'home.save', beArgs: {} }))
    expect(el).toHaveOnEvent('click', 'home.save')
  })
})
