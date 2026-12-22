// src/fe/persist/createPersist.test.ts

import { describe, it, expect } from 'vitest'
import { createPersist } from './createPersist.ts'

describe('createPersist', () => {
  it('returns localStorage info for { localStorage: key }', () => {
    expect(createPersist({ localStorage: 'k' })).toEqual({ type: 'localStorage', key: 'k' })
  })

  it('returns sessionStorage info for { sessionStorage: key }', () => {
    expect(createPersist({ sessionStorage: 'k' })).toEqual({ type: 'sessionStorage', key: 'k' })
  })
})
