// @vitest-environment jsdom
// src/testing/walkVnode.test.ts

import { describe, it, expect, vi } from 'vitest'
import { Fragment } from 'hono/jsx'
import { walkVnode } from './walkVnode.ts'
import type { Vnode } from '../types.ts'

// Synthetic vnodes for traversal tests — children as `any` because our Vnode
// type uses hono's `Child` which requires JSXNode properties a synthetic test
// vnode doesn't have. Never passed to a renderer, only walked.
function v(tag: string, children: any = []): Vnode {
  return { tag, props: {}, children } as Vnode
}

describe('walkVnode — elements', () => {
  it('visits a single element', () => {
    const visit = vi.fn()
    walkVnode(v('div') as any, visit)
    expect(visit).toHaveBeenCalledTimes(1)
    expect((visit.mock.calls[0]![0] as Vnode).tag).toBe('div')
  })

  it('visits nested elements in pre-order (parent before children)', () => {
    const tags: string[] = []
    const tree = v('div', [v('form', [v('button'), v('span')])])
    walkVnode(tree as any, (node) => { tags.push(node.tag as string) })
    expect(tags).toEqual(['div', 'form', 'button', 'span'])
  })

  it('visits deep grandchildren in document order', () => {
    const tags: string[] = []
    const tree = v('a', [v('b', [v('c', [v('d')])]), v('e')])
    walkVnode(tree as any, (node) => { tags.push(node.tag as string) })
    expect(tags).toEqual(['a', 'b', 'c', 'd', 'e'])
  })
})

describe('walkVnode — fragments', () => {
  it('visits fragment children transparently', () => {
    const tags: string[] = []
    const frag = { tag: Fragment, props: {}, children: [v('div'), v('span')] } as unknown as Vnode
    walkVnode(frag as any, (node) => { tags.push(String(node.tag)) })
    expect(tags[0]).toBe(String(Fragment))
    expect(tags).toContain('div')
    expect(tags).toContain('span')
  })

  it('handles nested fragments', () => {
    const tags: string[] = []
    const inner = { tag: Fragment, props: {}, children: [v('span')] } as unknown as Vnode
    const outer = { tag: Fragment, props: {}, children: [v('div'), inner] } as unknown as Vnode
    walkVnode(outer as any, (node) => { tags.push(String(node.tag)) })
    expect(tags).toContain('div')
    expect(tags).toContain('span')
  })
})

describe('walkVnode — arrays', () => {
  it('visits array children in order', () => {
    const tags: string[] = []
    const arr = [v('a'), v('b'), v('c')]
    walkVnode(arr as any, (node) => { tags.push(node.tag as string) })
    expect(tags).toEqual(['a', 'b', 'c'])
  })

  it('handles nested arrays', () => {
    const tags: string[] = []
    const arr = [v('a'), [v('b'), v('c')], v('d')]
    walkVnode(arr as any, (node) => { tags.push(node.tag as string) })
    expect(tags).toEqual(['a', 'b', 'c', 'd'])
  })

  it('handles empty arrays (no visits)', () => {
    const visit = vi.fn()
    walkVnode([] as any, visit)
    expect(visit).not.toHaveBeenCalled()
  })
})

describe('walkVnode — non-element children', () => {
  it('skips null', () => {
    const visit = vi.fn()
    walkVnode(null as any, visit)
    expect(visit).not.toHaveBeenCalled()
  })

  it('skips undefined', () => {
    const visit = vi.fn()
    walkVnode(undefined as any, visit)
    expect(visit).not.toHaveBeenCalled()
  })

  it('skips strings', () => {
    const visit = vi.fn()
    walkVnode('hello' as any, visit)
    expect(visit).not.toHaveBeenCalled()
  })

  it('skips numbers', () => {
    const visit = vi.fn()
    walkVnode(42 as any, visit)
    expect(visit).not.toHaveBeenCalled()
  })

  it('skips booleans', () => {
    const visit = vi.fn()
    walkVnode(true as any, visit)
    walkVnode(false as any, visit)
    expect(visit).not.toHaveBeenCalled()
  })

  it('skips non-element children inside an element', () => {
    const tags: string[] = []
    const tree = v('div', ['text', 42, true, null, undefined, v('span')])
    walkVnode(tree as any, (node) => { tags.push(node.tag as string) })
    expect(tags).toEqual(['div', 'span'])
  })
})

describe('walkVnode — early stop', () => {
  it('stops traversal when visit returns true', () => {
    const tags: string[] = []
    const tree = v('a', [v('b'), v('c'), v('d')])
    walkVnode(tree as any, (node) => {
      tags.push(node.tag as string)
      if (node.tag === 'b') return true
    })
    expect(tags).toEqual(['a', 'b'])
  })

  it('does not visit children when parent visit returns true', () => {
    const tags: string[] = []
    const tree = v('a', [v('b', [v('c')])])
    walkVnode(tree as any, (node) => {
      tags.push(node.tag as string)
      if (node.tag === 'a') return true
    })
    expect(tags).toEqual(['a'])
  })

  it('continues when visit returns false/undefined', () => {
    const tags: string[] = []
    const tree = v('a', [v('b')])
    walkVnode(tree as any, (node) => { tags.push(node.tag as string); return false })
    expect(tags).toEqual(['a', 'b'])
  })

  it('continues when visit returns undefined implicitly', () => {
    const tags: string[] = []
    const tree = v('a', [v('b')])
    walkVnode(tree as any, (node) => { tags.push(node.tag as string) })
    expect(tags).toEqual(['a', 'b'])
  })
})

describe('walkVnode — children traversal', () => {
  it('descends into children when present', () => {
    const tags: string[] = []
    const tree = v('a', [v('b', [v('c')])])
    walkVnode(tree as any, (node) => { tags.push(node.tag as string) })
    expect(tags).toEqual(['a', 'b', 'c'])
  })

  it('handles vnodes with no children field', () => {
    const tags: string[] = []
    const tree = { tag: 'a', props: {} } as unknown as Vnode
    walkVnode(tree as any, (node) => { tags.push(node.tag as string) })
    expect(tags).toEqual(['a'])
  })
})
