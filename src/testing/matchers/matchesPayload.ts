// src/testing/matchers/matchesPayload.ts

import type { AsymmetricMatcher } from '../../types.ts'

/**
 * Structural check for any state ref — an object or function with a string
 * `__id`. This includes actions (functions), signals/computeds/propSignals
 * (objects), and EachField accessors (objects).
 */
function isStateRef(v: unknown): v is { readonly __id: string } {
  return (
    v !== null &&
    (typeof v === 'object' || typeof v === 'function') &&
    '__id' in v &&
    typeof (v as { __id: unknown }).__id === 'string'
  )
}

export function matchesPayload(actual: unknown, expected: unknown): boolean {
  // Asymmetric matchers — highest priority
  if (expected && typeof expected === 'object' && 'asymmetricMatch' in expected) {
    return (expected as AsymmetricMatcher).asymmetricMatch(actual)
  }

  // StateRef — compare by __id (string vs string)
  if (isStateRef(expected)) {
    return actual === expected.__id
  }

  // Empty object wildcard
  if (expected && typeof expected === 'object' && !Array.isArray(expected) && Object.keys(expected).length === 0) {
    return actual == null || typeof actual === 'object'
  }

  // Primitives
  if (typeof expected !== 'object' || expected === null) {
    return Object.is(actual, expected)
  }

  // Arrays
  if (Array.isArray(expected)) {
    if (!Array.isArray(actual) || actual.length !== expected.length) return false
    return expected.every((v, i) => matchesPayload(actual[i], v))
  }

  // Recursive object partial match
  if (typeof actual !== 'object' || actual === null) return false
  for (const key of Object.keys(expected)) {
    if (!matchesPayload((actual as Record<string, unknown>)[key], (expected as Record<string, unknown>)[key])) {
      return false
    }
  }
  return true
}
