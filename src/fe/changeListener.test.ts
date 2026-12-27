// @vitest-environment jsdom
// src/fe/changeListener.test.ts

import { describe, it, expect, vi } from 'vitest'
import { changeListener } from './changeListener.ts'
import { signal } from './signal.ts'
import { makeDomContext } from './makeDomContext.ts'
import type { ChangeContext } from '../types.ts'

describe('changeListener — basic', () => {
  it('returns a callable with __kind "action"', () => {
    const a = changeListener(() => { })
    expect(a.__kind).toBe('action')
    expect(typeof a).toBe('function')
  })

  it('runs fn on first call (wire) with a ChangeContext', () => {
    const fn = vi.fn()
    const a = changeListener(fn)
    a({ ...makeDomContext(), feEachItem: undefined, beArgs: {}, __isChangeContext: true } as ChangeContext)
    expect(fn).toHaveBeenCalledTimes(1)
  })

  it('tracks signal reads on first call — re-runs on signal change', () => {
    const sum = signal(0)
    const fn = vi.fn(({ doc }: ChangeContext) => { doc.title = `Sum: ${sum.get()}` })
    const a = changeListener(fn)

    a({ ...makeDomContext(), feEachItem: undefined, beArgs: {}, __isChangeContext: true } as ChangeContext)
    expect(fn).toHaveBeenCalledTimes(1)

    sum.set(1)
    expect(fn).toHaveBeenCalledTimes(2)
  })

  it('returns unsubscribe handles from the initial wired call', () => {
    const sum = signal(0)
    const fn = vi.fn(({ doc }: ChangeContext) => { doc.title = `Sum: ${sum.get()}` })
    const a = changeListener(fn)

    const unsubs = (a as unknown as (ctx: ChangeContext) => (() => void)[])({
      ...makeDomContext(), feEachItem: undefined, beArgs: {},
    } as ChangeContext)
    expect(Array.isArray(unsubs)).toBe(true)
    expect(unsubs.length).toBeGreaterThan(0)
  })
})
