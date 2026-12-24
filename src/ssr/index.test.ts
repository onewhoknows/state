// src/ssr/index.test.ts

import * as SSR from './index.ts'
import { describe, it, expect } from 'vitest'


describe('ssr/index — public API surface', () => {
  it('exports the documented runtime functions', () => {
    expect(Object.keys(SSR).sort()).toEqual(
      ['StateScript', 'serializeState', 'stateToJSON'].sort(),
    )
  })

  it('all runtime exports are functions', () => {
    for (const [name, val] of Object.entries(SSR)) {
      expect(typeof val, `${name} should be a function`).toBe('function')
    }
  })
})
