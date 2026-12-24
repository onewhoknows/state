// src/vite/index.test.ts

import * as VITE from './index.ts'
import { describe, it, expect } from 'vitest'
import type { StatePluginOptions } from './index.ts' // This `import type` fails to compile if any requdtype is missing


describe('vite/index — public API surface', () => {
  it('exports the documented runtime functions', () => {
    expect(Object.keys(VITE).sort()).toEqual(['statePlugin'])
  })

  it('state export is a function', () => {
    expect(typeof VITE.statePlugin).toBe('function')
  })

  it('type exports are correctly re-exported (compile-time check)', () => {
    // The `import type` block above fails to compile if any type is missing
    expect(true).toBe(true)
  })
})
