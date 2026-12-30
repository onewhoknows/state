// src/testing/makeWin.test.ts
//
// Note: no `@vitest-environment jsdom` pragma. This file runs in pure node —
// the point of makeWin is that state-file tests can be run without jsdom.

import { describe, it, expect, vi } from 'vitest'
import { makeWin } from './makeWin.ts'

describe('makeWin — defaults', () => {
  it('returns an object (cast as Window)', () => {
    const win = makeWin()
    expect(typeof win).toBe('object')
    expect(win).not.toBeNull()
  })

  it('location defaults to { href: "http://localhost/" }', () => {
    expect(makeWin().location.href).toBe('http://localhost/')
  })

  it('scrollTo defaults to a vi.fn', () => {
    const win = makeWin()
    expect(vi.isMockFunction(win.scrollTo)).toBe(true)
  })

  it('scrollY defaults to 0', () => {
    expect(makeWin().scrollY).toBe(0)
  })

  it('innerWidth defaults to 1024', () => {
    expect(makeWin().innerWidth).toBe(1024)
  })

  it('innerHeight defaults to 768', () => {
    expect(makeWin().innerHeight).toBe(768)
  })

  it('localStorage defaults to an object with spyable getItem/setItem/removeItem', () => {
    const win = makeWin()
    expect(vi.isMockFunction(win.localStorage.getItem)).toBe(true)
    expect(vi.isMockFunction(win.localStorage.setItem)).toBe(true)
    expect(vi.isMockFunction(win.localStorage.removeItem)).toBe(true)
  })

  it('localStorage.getItem defaults to returning null', () => {
    expect(makeWin().localStorage.getItem('any-key')).toBeNull()
  })

  it('addEventListener defaults to a vi.fn', () => {
    const win = makeWin()
    expect(vi.isMockFunction(win.addEventListener)).toBe(true)
  })

  it('removeEventListener defaults to a vi.fn', () => {
    const win = makeWin()
    expect(vi.isMockFunction(win.removeEventListener)).toBe(true)
  })
})

describe('makeWin — overrides', () => {
  it('overrides location', () => {
    const win = makeWin({ location: { href: 'https://example.com/path' } })
    expect(win.location.href).toBe('https://example.com/path')
  })

  it('overrides scrollTo with a custom function', () => {
    const scrollTo = vi.fn()
    const win = makeWin({ scrollTo })
    win.scrollTo(0, 100)
    expect(scrollTo).toHaveBeenCalledWith(0, 100)
  })

  it('overrides scrollY', () => {
    expect(makeWin({ scrollY: 250 }).scrollY).toBe(250)
  })

  it('overrides innerWidth', () => {
    expect(makeWin({ innerWidth: 1920 }).innerWidth).toBe(1920)
  })

  it('overrides innerHeight', () => {
    expect(makeWin({ innerHeight: 1080 }).innerHeight).toBe(1080)
  })

  it('overrides localStorage with a custom object', () => {
    const custom = {
      getItem: vi.fn(() => 'stored'),
      setItem: vi.fn(),
      removeItem: vi.fn(),
    } as unknown as Storage
    const win = makeWin({ localStorage: custom })
    expect(win.localStorage).toBe(custom)
    expect(win.localStorage.getItem('k')).toBe('stored')
  })

  it('overrides addEventListener with a custom function', () => {
    const addEventListener = vi.fn()
    const win = makeWin({ addEventListener })
    const fn = vi.fn()
    win.addEventListener('resize', fn)
    expect(addEventListener).toHaveBeenCalledWith('resize', fn)
  })

  it('overrides removeEventListener with a custom function', () => {
    const removeEventListener = vi.fn()
    const win = makeWin({ removeEventListener })
    const fn = vi.fn()
    win.removeEventListener('resize', fn)
    expect(removeEventListener).toHaveBeenCalledWith('resize', fn)
  })

  it('overrides multiple fields together', () => {
    const scrollTo = vi.fn()
    const win = makeWin({
      location: { href: 'https://custom/' },
      scrollTo,
      scrollY: 100,
      innerWidth: 500,
      innerHeight: 500,
    })
    expect(win.location.href).toBe('https://custom/')
    expect(win.scrollTo).toBe(scrollTo)
    expect(win.scrollY).toBe(100)
    expect(win.innerWidth).toBe(500)
    expect(win.innerHeight).toBe(500)
  })
})

describe('makeWin — spyability', () => {
  it('default scrollTo records calls', () => {
    const win = makeWin()
    win.scrollTo(0, 0)
    win.scrollTo(100, 200)
    expect(win.scrollTo).toHaveBeenCalledTimes(2)
    expect(win.scrollTo).toHaveBeenNthCalledWith(1, 0, 0)
    expect(win.scrollTo).toHaveBeenNthCalledWith(2, 100, 200)
  })

  it('default localStorage.setItem records calls', () => {
    const win = makeWin()
    win.localStorage.setItem('num1', '5')
    expect(win.localStorage.setItem).toHaveBeenCalledWith('num1', '5')
  })

  it('default localStorage.removeItem records calls', () => {
    const win = makeWin()
    win.localStorage.removeItem('num1')
    expect(win.localStorage.removeItem).toHaveBeenCalledWith('num1')
  })

  it('default addEventListener records calls', () => {
    const win = makeWin()
    const fn = vi.fn()
    win.addEventListener('resize', fn)
    expect(win.addEventListener).toHaveBeenCalledWith('resize', fn)
  })

  it('default removeEventListener records calls', () => {
    const win = makeWin()
    const fn = vi.fn()
    win.removeEventListener('resize', fn)
    expect(win.removeEventListener).toHaveBeenCalledWith('resize', fn)
  })
})

describe('makeWin — isolation between calls', () => {
  it('each call returns a fresh object', () => {
    const win1 = makeWin()
    const win2 = makeWin()
    expect(win1).not.toBe(win2)
  })

  it('each call gets a fresh scrollTo mock', () => {
    const win1 = makeWin()
    const win2 = makeWin()
    win1.scrollTo(0, 0)
    expect(win1.scrollTo).toHaveBeenCalledTimes(1)
    expect(win2.scrollTo).not.toHaveBeenCalled()
  })

  it('each call gets a fresh localStorage mock', () => {
    const win1 = makeWin()
    const win2 = makeWin()
    win1.localStorage.setItem('a', '1')
    expect(win1.localStorage.setItem).toHaveBeenCalledTimes(1)
    expect(win2.localStorage.setItem).not.toHaveBeenCalled()
  })
})

describe('makeWin — jsdom-free', () => {
  it('works when window global is undefined', () => {
    // Node env has no `window` — the helper builds a Window-shaped object
    // without needing the real one.
    const win = makeWin()
    expect(win.innerWidth).toBe(1024)
    expect(() => win.scrollTo(0, 0)).not.toThrow()
  })
})
