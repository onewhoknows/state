// src/testing/makeDoc.test.ts
//
// Note: no `@vitest-environment jsdom` pragma. This file runs in pure node —
// the point of makeDoc is that state-file tests can be run without jsdom.

import { describe, it, expect, vi } from 'vitest'
import { makeDoc } from './makeDoc.ts'

describe('makeDoc — defaults', () => {
  it('returns an object (cast as Document)', () => {
    const doc = makeDoc()
    expect(typeof doc).toBe('object')
    expect(doc).not.toBeNull()
  })

  it('title defaults to empty string', () => {
    expect(makeDoc().title).toBe('')
  })

  it('body defaults to a plain object (not a real HTMLElement)', () => {
    const doc = makeDoc()
    expect(typeof doc.body).toBe('object')
    expect(doc.body).not.toBeNull()
  })

  it('documentElement defaults to a plain object', () => {
    const doc = makeDoc()
    expect(typeof doc.documentElement).toBe('object')
    expect(doc.documentElement).not.toBeNull()
  })

  it('querySelector defaults to a vi.fn returning null', () => {
    const doc = makeDoc()
    expect(vi.isMockFunction(doc.querySelector)).toBe(true)
    expect(doc.querySelector('div')).toBeNull()
  })

  it('querySelectorAll defaults to a vi.fn returning empty array', () => {
    const doc = makeDoc()
    expect(vi.isMockFunction(doc.querySelectorAll)).toBe(true)
    expect(doc.querySelectorAll('div')).toEqual([])
  })

  it('createElement defaults to a vi.fn returning { tagName: UPPERCASE }', () => {
    const doc = makeDoc()
    expect(vi.isMockFunction(doc.createElement)).toBe(true)
    const el = doc.createElement('div') as unknown as { tagName: string }
    expect(el.tagName).toBe('DIV')
  })

  it('createElement uppercases the tag name', () => {
    const doc = makeDoc()
    const span = doc.createElement('span') as unknown as { tagName: string }
    const button = doc.createElement('button') as unknown as { tagName: string }
    expect(span.tagName).toBe('SPAN')
    expect(button.tagName).toBe('BUTTON')
  })
})

describe('makeDoc — overrides', () => {
  it('overrides title', () => {
    expect(makeDoc({ title: 'Custom Title' }).title).toBe('Custom Title')
  })

  it('overrides body', () => {
    const fakeBody = { tagName: 'BODY', id: 'body-id' } as unknown as HTMLElement
    expect(makeDoc({ body: fakeBody }).body).toBe(fakeBody)
  })

  it('overrides documentElement', () => {
    const fakeHtml = { tagName: 'HTML', lang: 'en' } as unknown as HTMLElement
    expect(makeDoc({ documentElement: fakeHtml }).documentElement).toBe(fakeHtml)
  })

  it('overrides querySelector with a custom function', () => {
    const fakeEl = { tagName: 'DIV' } as unknown as Element
    const qs = vi.fn(() => fakeEl)
    const doc = makeDoc({ querySelector: qs })
    expect(doc.querySelector('.hit')).toBe(fakeEl)
    expect(qs).toHaveBeenCalledWith('.hit')
  })

  it('overrides querySelectorAll with a custom function', () => {
    const fakeEls = [{ tagName: 'DIV' }, { tagName: 'SPAN' }] as unknown as Element[]
    const qsa = vi.fn(() => fakeEls)
    const doc = makeDoc({ querySelectorAll: qsa })
    expect(doc.querySelectorAll('*')).toBe(fakeEls)
  })

  it('overrides createElement with a custom function', () => {
    const fakeEl = { tagName: 'CUSTOM' } as unknown as Element
    const ce = vi.fn(() => fakeEl)
    const doc = makeDoc({ createElement: ce })
    expect(doc.createElement('custom')).toBe(fakeEl)
    expect(ce).toHaveBeenCalledWith('custom')
  })

  it('overrides multiple fields together', () => {
    const body = { id: 'b' } as unknown as HTMLElement
    const html = { id: 'h' } as unknown as HTMLElement
    const doc = makeDoc({
      title: 'Multi',
      body,
      documentElement: html,
    })
    expect(doc.title).toBe('Multi')
    expect(doc.body).toBe(body)
    expect(doc.documentElement).toBe(html)
  })
})

describe('makeDoc — spyability', () => {
  it('default querySelector records calls', () => {
    const doc = makeDoc()
    doc.querySelector('form')
    doc.querySelector('button')
    expect(doc.querySelector).toHaveBeenCalledTimes(2)
    expect(doc.querySelector).toHaveBeenNthCalledWith(1, 'form')
    expect(doc.querySelector).toHaveBeenNthCalledWith(2, 'button')
  })

  it('default createElement records calls', () => {
    const doc = makeDoc()
    doc.createElement('div')
    doc.createElement('input')
    expect(doc.createElement).toHaveBeenCalledTimes(2)
    expect(doc.createElement).toHaveBeenCalledWith('div')
    expect(doc.createElement).toHaveBeenCalledWith('input')
  })

  it('title is mutable — matches real Document behavior', () => {
    const doc = makeDoc({ title: 'Initial' })
    doc.title = 'Updated'
    expect(doc.title).toBe('Updated')
  })
})

describe('makeDoc — isolation between calls', () => {
  it('each call returns a fresh object', () => {
    const doc1 = makeDoc()
    const doc2 = makeDoc()
    expect(doc1).not.toBe(doc2)
  })

  it('mutating one doc does not affect another', () => {
    const doc1 = makeDoc()
    const doc2 = makeDoc()
    doc1.title = 'Doc 1'
    expect(doc2.title).toBe('')
  })

  it('each call gets a fresh querySelector mock', () => {
    const doc1 = makeDoc()
    const doc2 = makeDoc()
    doc1.querySelector('div')
    expect(doc1.querySelector).toHaveBeenCalledTimes(1)
    expect(doc2.querySelector).not.toHaveBeenCalled()
  })
})

describe('makeDoc — jsdom-free', () => {
  it('works when document global is undefined', () => {
    // Prove the helper has no runtime dependency on the real `document`.
    // No stub needed — node env has no `document` by default.
    const doc = makeDoc()
    expect(doc.title).toBe('')
    expect(() => doc.querySelector('div')).not.toThrow()
  })
})
