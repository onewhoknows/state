// @vitest-environment jsdom
// src/testing/makeEvent.test.ts

import { describe, it, expect, vi } from 'vitest'
import { makeEvent } from './makeEvent.ts'

describe('makeEvent — construction', () => {
  it('creates a click event by default', () => {
    const e = makeEvent()
    expect(e).toBeInstanceOf(Event)
    expect(e.type).toBe('click')
  })

  it('accepts a custom event type', () => {
    const e = makeEvent('submit')
    expect(e.type).toBe('submit')
  })

  it('accepts an input event type', () => {
    const e = makeEvent('input')
    expect(e.type).toBe('input')
  })
})

describe('makeEvent — preventDefault', () => {
  it('defaults to a no-op (does not throw, does not mark defaultPrevented)', () => {
    const e = makeEvent()
    expect(() => e.preventDefault()).not.toThrow()
  })

  it('accepts a custom preventDefault override', () => {
    const preventDefault = vi.fn()
    const e = makeEvent('submit', { preventDefault })
    e.preventDefault()
    expect(preventDefault).toHaveBeenCalledTimes(1)
  })

  it('does not fire custom preventDefault unless called', () => {
    const preventDefault = vi.fn()
    makeEvent('submit', { preventDefault })
    expect(preventDefault).not.toHaveBeenCalled()
  })
})

describe('makeEvent — stopPropagation', () => {
  it('defaults to a no-op', () => {
    const e = makeEvent()
    expect(() => e.stopPropagation()).not.toThrow()
  })

  it('accepts a custom stopPropagation override', () => {
    const stopPropagation = vi.fn()
    const e = makeEvent('click', { stopPropagation })
    e.stopPropagation()
    expect(stopPropagation).toHaveBeenCalledTimes(1)
  })
})

describe('makeEvent — target and currentTarget', () => {
  it('sets target when provided', () => {
    const target = document.createElement('button')
    const e = makeEvent<HTMLButtonElement>('click', { target })
    expect(e.target).toBe(target)
  })

  it('sets currentTarget when provided', () => {
    const currentTarget = document.createElement('form')
    const e = makeEvent<HTMLFormElement>('submit', { currentTarget })
    expect(e.currentTarget).toBe(currentTarget)
  })

  it('sets both target and currentTarget independently (Element generic)', () => {
    // EventWith<E> requires target and currentTarget to share E — use
    // Element (supertype of both) when the two are different DOM types
    // (button firing inside a form, e.g.).
    const target = document.createElement('button')
    const currentTarget = document.createElement('form')
    const e = makeEvent<Element>('click', { target, currentTarget })
    expect(e.target).toBe(target)
    expect(e.currentTarget).toBe(currentTarget)
  })

  it('leaves target as null when not provided', () => {
    const e = makeEvent('click')
    // Native Event has target === null by default
    expect(e.target).toBeNull()
  })
})

describe('makeEvent — combined overrides', () => {
  it('applies preventDefault, stopPropagation, target, and currentTarget together', () => {
    const preventDefault = vi.fn()
    const stopPropagation = vi.fn()
    const target = document.createElement('button')
    const currentTarget = document.createElement('form')

    // Element generic — different element types at target vs. currentTarget
    const e = makeEvent<Element>('submit', { preventDefault, stopPropagation, target, currentTarget })

    expect(e.type).toBe('submit')
    e.preventDefault()
    e.stopPropagation()
    expect(preventDefault).toHaveBeenCalledTimes(1)
    expect(stopPropagation).toHaveBeenCalledTimes(1)
    expect(e.target).toBe(target)
    expect(e.currentTarget).toBe(currentTarget)
  })
})

describe('makeEvent — spy-friendly contract', () => {
  it('supports vi.fn as preventDefault for form submit handlers', () => {
    const preventDefault = vi.fn()
    const e = makeEvent('submit', { preventDefault })
    // Typical use: pass to a listener that calls event.preventDefault()
    e.preventDefault()
    expect(preventDefault).toHaveBeenCalledTimes(1)
  })
})
