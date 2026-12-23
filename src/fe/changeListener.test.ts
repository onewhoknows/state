// @vitest-environment jsdom
// src/fe/changeListener.test.ts

import { describe, it, expect, vi } from 'vitest'
import { changeListener } from './changeListener.ts'
import { signal } from './signal.ts'
import { computed } from './computed.ts'
import { makeDomContext } from './makeDomContext.ts'
import type { ChangeContext } from './types.ts'

function fire(listener: any, ctx?: any) {
  listener((ctx ?? makeDomContext()) as ChangeContext)
}

describe('changeListener — basic', () => {
  it('returns a callable with __kind "action"', () => {
    const a = changeListener(() => { })
    expect(a.__kind).toBe('action')
    expect(typeof a).toBe('function')
  })

  it('runs fn on first call (wire) with a ChangeContext', () => {
    const fn = vi.fn()
    const a = changeListener(fn)
    fire(a)
    expect(fn).toHaveBeenCalledTimes(1)
    expect(fn.mock.calls[0]![0].doc).toBe(document)
  })

  it('tracks signal reads on first call — re-runs on signal change', () => {
    const sum = signal(0)
    const fn = vi.fn(({ doc }: ChangeContext) => { doc.title = `Sum: ${sum.get()}` })
    const a = changeListener(fn)

    fire(a)
    expect(fn).toHaveBeenCalledTimes(1)

    sum.set(1)
    expect(fn).toHaveBeenCalledTimes(2)

    sum.set(2)
    expect(fn).toHaveBeenCalledTimes(3)
  })

  it('tracks computed reads on first call — re-runs on computed change', () => {
    const num = signal(1)
    const doubled = computed(() => num.get() * 2)
    const fn = vi.fn(({ doc }: ChangeContext) => { doc.title = `D: ${doubled.get()}` })
    const a = changeListener(fn)

    fire(a)
    expect(fn).toHaveBeenCalledTimes(1)

    num.set(5)
    expect(fn).toHaveBeenCalledTimes(2)
  })

  it('re-runs only when deps change — not on unrelated signal changes', () => {
    const a = signal(0)
    const unrelated = signal(0)
    const fn = vi.fn(({ doc }: ChangeContext) => { doc.title = `A: ${a.get()}` })
    const cl = changeListener(fn)

    fire(cl)
    expect(fn).toHaveBeenCalledTimes(1)

    unrelated.set(5)
    expect(fn).toHaveBeenCalledTimes(1)  // not triggered

    a.set(1)
    expect(fn).toHaveBeenCalledTimes(2)
  })

  it('does not re-setup if called a second time', () => {
    const a = signal(0)
    const fn = vi.fn(({ doc }: ChangeContext) => { doc.title = `A: ${a.get()}` })
    const cl = changeListener(fn)

    fire(cl)
    fire(cl)  // second call — no re-setup

    expect(fn).toHaveBeenCalledTimes(2)  // two fires from the two calls

    a.set(1)
    expect(fn).toHaveBeenCalledTimes(3)  // only one re-run from the dep change
  })

  it('returns unsubscribe handles from the initial wired call', () => {
    const sum = signal(0)
    const fn = vi.fn(({ doc }: ChangeContext) => { doc.title = `Sum: ${sum.get()}` })
    const cl = changeListener(fn)

    const unsubs = cl(makeDomContext() as ChangeContext)

    expect(Array.isArray(unsubs)).toBe(true)
    expect(unsubs.length).toBeGreaterThan(0)
    expect(typeof unsubs[0]).toBe('function')
  })

  it('returns [] on subsequent calls (already set up)', () => {
    const sum = signal(0)
    const cl = changeListener(({ doc }) => { doc.title = `Sum: ${sum.get()}` })

    cl(makeDomContext() as ChangeContext)  // setup — returns unsubs
    const unsubs = cl(makeDomContext() as ChangeContext)  // fire-only — returns []

    expect(unsubs).toEqual([])
  })

  it('calling returned unsubs detaches subscriptions', () => {
    const sum = signal(0)
    const fn = vi.fn(({ doc }: ChangeContext) => { doc.title = `Sum: ${sum.get()}` })
    const cl = changeListener(fn)

    const unsubs = cl(makeDomContext() as ChangeContext)
    expect(fn).toHaveBeenCalledTimes(1)

    sum.set(1)
    expect(fn).toHaveBeenCalledTimes(2)

    for (const u of unsubs) u()
    sum.set(2)
    expect(fn).toHaveBeenCalledTimes(2)  // no more fires
  })
})
