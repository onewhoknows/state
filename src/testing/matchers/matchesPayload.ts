import type { AsymmetricMatcher } from '../../types.ts'

/**
 * Partial-match semantics with asymmetric support. Every key in `expected`
 * must match the corresponding key in `actual` — extra keys in `actual` are
 * ignored. Empty expected object matches "absent OR any object" so users
 * don't have to spell out `beArgs: {}` for payloads that omit it.
 *
 * Asymmetric matchers (`expect.objectContaining`, `expect.stringContaining`,
 * etc.) delegate via `.asymmetricMatch(actual)`.
 *
 * Internal — not re-exported from the testing barrel.
 */
export function matchesPayload(actual: unknown, expected: unknown): boolean {
  if (expected && typeof expected === 'object' && 'asymmetricMatch' in expected) {
    return (expected as AsymmetricMatcher).asymmetricMatch(actual)
  }
  if (expected && typeof expected === 'object' && !Array.isArray(expected) && Object.keys(expected).length === 0) {
    // Empty expected object — permissive. Matches absent (null/undefined) or
    // any object (including non-empty). `beArgs: {}` won't fail on a payload
    // that omits beArgs entirely.
    return actual == null || typeof actual === 'object'
  }
  if (typeof expected !== 'object' || expected === null) {
    return Object.is(actual, expected)
  }
  if (Array.isArray(expected)) {
    if (!Array.isArray(actual) || actual.length !== expected.length) return false
    return expected.every((v, i) => matchesPayload(actual[i], v))
  }
  if (typeof actual !== 'object' || actual === null) return false
  for (const key of Object.keys(expected)) {
    if (!matchesPayload((actual as Record<string, unknown>)[key], (expected as Record<string, unknown>)[key])) {
      return false
    }
  }
  return true
}
