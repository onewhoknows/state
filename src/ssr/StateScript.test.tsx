/** @jsxImportSource hono/jsx */

// src/ssr/StateScript.test.tsx

import { describe, it, expect, beforeEach } from 'vitest'
import { renderToString } from 'hono/jsx/dom/server'
import { StateScript } from './StateScript.tsx'
import { register, clearRegistry } from '../runtime/registry.ts'
import { signal } from '../fe/signal.ts'
import { serializeState, stateToJSON } from './serialize.ts'

beforeEach(() => {
  clearRegistry()
})

describe('StateScript', () => {
  it('renders a script tag with id="onewhoknows-state"', () => {
    const html = renderToString(<StateScript />)
    expect(html).toContain('id="onewhoknows-state"')
  })

  it('renders type="application/json"', () => {
    const html = renderToString(<StateScript />)
    expect(html).toContain('type="application/json"')
  })

  it('renders an empty object when nothing is registered', () => {
    const html = renderToString(<StateScript />)
    expect(html).toContain('>{}<')
  })

  it('includes registered signal values', () => {
    const s = Object.assign(signal(42), { __id: 'home.num' } as const)
    register({ num: s })

    const html = renderToString(<StateScript />)
    expect(html).toContain('"home.num":42')
  })

  it('renders multiple signals', () => {
    const a = Object.assign(signal(1), { __id: 'home.a' } as const)
    const b = Object.assign(signal('hi'), { __id: 'home.b' } as const)
    register({ a, b })

    const html = renderToString(<StateScript />)
    expect(html).toContain('"home.a":1')
    expect(html).toContain('"home.b":"hi"')
  })

  it('escapes < in signal values to prevent script-tag injection', () => {
    const s = Object.assign(signal('</script>'), { __id: 'home.x' } as const)
    register({ x: s })

    const html = renderToString(<StateScript />)
    expect(html).not.toContain('</script></script>')
    expect(html).toContain('\\u003c/script>')
  })

  it('renders a valid script tag with the correct structure', () => {
    const html = renderToString(<StateScript />)
    // Matches <script id="onewhoknows-state" type="application/json">...</script>
    // Attributes may be ordered differently depending on renderer
    expect(html).toMatch(/<script[^>]*id="onewhoknows-state"[^>]*>.*<\/script>/)
  })
})

describe('serializeState — overrides', () => {
  it('merges override values with signal values', () => {
    const s = Object.assign(signal(1), { __id: 'home.num' } as const)
    register({ num: s })
    expect(serializeState({ 'home.num': 99 })).toEqual({ 'home.num': 99 })
  })

  it('adds override keys that are not in the registry', () => {
    const s = Object.assign(signal(1), { __id: 'home.num' } as const)
    register({ num: s })
    expect(serializeState({ 'extra.key': 'hello' }))
      .toEqual({ 'home.num': 1, 'extra.key': 'hello' })
  })

  it('returns signal values unchanged when no overrides', () => {
    const s = Object.assign(signal(1), { __id: 'home.num' } as const)
    register({ num: s })
    expect(serializeState()).toEqual({ 'home.num': 1 })
    expect(serializeState(undefined)).toEqual({ 'home.num': 1 })
  })

  it('uses overrides to override signal values', () => {
    const s = Object.assign(signal(1), { __id: 'home.num' } as const)
    register({ num: s })
    const html = renderToString(<StateScript overrides={{ 'home.num': 42 }} />)
    expect(html).toContain('"home.num":42')
  })

  it('adds override keys not present in the registry', () => {
    const html = renderToString(<StateScript overrides={{ 'extra.key': 'hello' }} />)
    expect(html).toContain('"extra.key":"hello"')
  })

  it('renders without overrides', () => {
    const s = Object.assign(signal(1), { __id: 'home.num' } as const)
    register({ num: s })
    const html = renderToString(<StateScript />)
    expect(html).toContain('"home.num":1')
  })
})

describe('stateToJSON — overrides', () => {
  it('serializes merged overrides', () => {
    const s = Object.assign(signal(1), { __id: 'home.num' } as const)
    register({ num: s })
    expect(stateToJSON({ 'home.num': 42 })).toBe('{"home.num":42}')
  })

  it('escapes < in override values', () => {
    expect(stateToJSON({ 'x.y': '</script>' })).toContain('\\u003c/script>')
  })
})
