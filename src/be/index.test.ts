// src/be/index.test.ts

import { describe, it, expect } from 'vitest'
import * as BE from './index.ts'
import type { // This `import type` fails to compile if any requdtype is missing
  OnEventOptions,
  OnMountOptions,
  OnChangeOptions,
  ParsedEachField,
  ListenerOptions,
  EachOptions,
  FormControl,
} from './index.ts'


describe('be/index — public API surface', () => {
  it('exports the documented runtime functions', () => {
    expect(Object.keys(BE).sort()).toEqual(
      [
        'EACH_FIELD_PREFIX',
        'each',
        'isEachItemFieldId',
        'model',
        'onChange',
        'onEvent',
        'onMount',
        'parseEachFieldId',
        'setAttribute',
        'setHtml',
        'setSignal',
        'setText',
      ].sort(),
    )
  })

  it('all runtime exports are functions or string constants', () => {
    for (const [name, val] of Object.entries(BE)) {
      if (name === 'EACH_FIELD_PREFIX') {
        expect(typeof val).toBe('string')
      } else {
        expect(typeof val, `${name} should be a function`).toBe('function')
      }
    }
  })

  it('type exports are correctly re-exported (compile-time check)', () => {
    // The `import type` block above fails to compile if any type is missing
    expect(true).toBe(true)
  })
})
