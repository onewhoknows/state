// src/compile/index.test.ts

import { describe, it, expect } from 'vitest'
import * as COMPILE from './index.ts'
import type { // This `import type` fails to compile if any requdtype is missing
  CompileAllOptions,
  CompileAllResult,
  CompiledStateFile,
  StateKey,
  StateKind,
} from './index.ts'


describe('compile/index — public API surface', () => {
  it('exports the documented runtime functions', () => {
    expect(Object.keys(COMPILE).sort()).toEqual(
      [
        'compileAll',
        'compileIncremental',
        'compileStateFile',
        'compileStateFiles',
        'writeCompiledState',
        'writeIndex',
      ].sort(),
    )
  })

  it('all runtime exports are functions', () => {
    for (const [name, val] of Object.entries(COMPILE)) {
      expect(typeof val, `${name} should be a function`).toBe('function')
    }
  })

  it('type exports are correctly re-exported (compile-time check)', () => {
    // The `import type` block above fails to compile if any type is missing
    expect(true).toBe(true)
  })
})
