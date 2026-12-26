// src/fe/str/str.test.ts

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { str } from './str.ts'
import { resetScheduler } from '../scheduler/resetScheduler.ts'
import type { StrSignal } from '../../types.ts'


beforeEach(() => {
  resetScheduler()
})

describe('str — construction', () => {
  it('defaults to empty string', () => {
    expect(str().get()).toBe('')
  })

  it('accepts an initial value', () => {
    expect(str('hello').get()).toBe('hello')
  })

  it('has __kind "signal"', () => {
    expect(str().__kind).toBe('signal')
  })
})

describe('str — append()', () => {
  it('appends to the end', () => {
    const s = str('hello')
    s.append(' world')
    expect(s.get()).toBe('hello world')
  })

  it('appends to an empty string', () => {
    const s = str()
    s.append('a')
    expect(s.get()).toBe('a')
  })

  it('append empty string is a no-op for subscribers', () => {
    const s = str('hello')
    const cb = vi.fn()
    s.subscribe(cb)
    cb.mockClear()

    s.append('')
    expect(cb).not.toHaveBeenCalled()
  })

  it('multiple appends accumulate', () => {
    const s = str()
    s.append('a')
    s.append('b')
    s.append('c')
    expect(s.get()).toBe('abc')
  })
})

describe('str — prepend()', () => {
  it('prepends to the start', () => {
    const s = str('world')
    s.prepend('hello ')
    expect(s.get()).toBe('hello world')
  })

  it('prepends to an empty string', () => {
    const s = str()
    s.prepend('a')
    expect(s.get()).toBe('a')
  })

  it('prepend empty string is a no-op for subscribers', () => {
    const s = str('hello')
    const cb = vi.fn()
    s.subscribe(cb)
    cb.mockClear()

    s.prepend('')
    expect(cb).not.toHaveBeenCalled()
  })

  it('multiple prepends reverse order', () => {
    const s = str()
    s.prepend('a')
    s.prepend('b')
    s.prepend('c')
    expect(s.get()).toBe('cba')
  })
})

describe('str — trim()', () => {
  it('trims leading whitespace', () => {
    const s = str('   hello')
    s.trim()
    expect(s.get()).toBe('hello')
  })

  it('trims trailing whitespace', () => {
    const s = str('hello   ')
    s.trim()
    expect(s.get()).toBe('hello')
  })

  it('trims both sides', () => {
    const s = str('  hello  ')
    s.trim()
    expect(s.get()).toBe('hello')
  })

  it('trims tabs and newlines', () => {
    const s = str('\t\nhello\r\n')
    s.trim()
    expect(s.get()).toBe('hello')
  })

  it('already-trimmed value is a no-op for subscribers', () => {
    const s = str('hello')
    const cb = vi.fn()
    s.subscribe(cb)
    cb.mockClear()

    s.trim()
    expect(s.get()).toBe('hello')
    expect(cb).not.toHaveBeenCalled()
  })

  it('whitespace-only string trims to empty', () => {
    const s = str('   ')
    s.trim()
    expect(s.get()).toBe('')
  })
})

describe('str — clear()', () => {
  it('clears to empty string', () => {
    const s = str('hello')
    s.clear()
    expect(s.get()).toBe('')
  })

  it('already-empty string is a no-op for subscribers', () => {
    const s = str()
    const cb = vi.fn()
    s.subscribe(cb)
    cb.mockClear()

    s.clear()
    expect(cb).not.toHaveBeenCalled()
  })
})

describe('str — subscribe()', () => {
  it('fires immediately with current value', () => {
    const s = str('hi')
    const cb = vi.fn()
    s.subscribe(cb)
    expect(cb).toHaveBeenCalledTimes(1)
    expect(cb).toHaveBeenCalledWith('hi')
  })

  it('notifies on append', () => {
    const s = str('hi')
    const cb = vi.fn()
    s.subscribe(cb)
    cb.mockClear()

    s.append('!')
    expect(cb).toHaveBeenCalledTimes(1)
    expect(cb).toHaveBeenCalledWith('hi!')
  })

  it('notifies on clear when non-empty', () => {
    const s = str('hi')
    const cb = vi.fn()
    s.subscribe(cb)
    cb.mockClear()

    s.clear()
    expect(cb).toHaveBeenCalledTimes(1)
    expect(cb).toHaveBeenCalledWith('')
  })

  it('unsubscribe stops notifications', () => {
    const s = str('hi')
    const cb = vi.fn()
    const unsub = s.subscribe(cb)
    cb.mockClear()

    unsub()
    s.append('!')
    expect(cb).not.toHaveBeenCalled()
  })
})

describe('str — chained operations', () => {
  it('append + trim produces expected result', () => {
    const s = str('  hello')
    s.append('   ')
    s.trim()
    expect(s.get()).toBe('hello')
  })

  it('prepend + append wraps content', () => {
    const s = str('middle')
    s.prepend('<')
    s.append('>')
    expect(s.get()).toBe('<middle>')
  })

  it('clear then append', () => {
    const s = str('old')
    s.clear()
    s.append('new')
    expect(s.get()).toBe('new')
  })
})

describe('str — untrack()', () => {
  it('returns the current value without tracking', () => {
    const s = str('hi')
    expect(s.untrack()).toBe('hi')
    s.append('!')
    expect(s.untrack()).toBe('hi!')
  })
})

describe('str — type compat', () => {
  it('is assignable to Signal<string>', () => {
    const s: StrSignal = str()
    const asSignal = s as { get(): string; set(v: string): void }
    expect(asSignal.get()).toBe('')
  })
})
