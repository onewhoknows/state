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
export declare function matchesPayload(actual: unknown, expected: unknown): boolean;
//# sourceMappingURL=matchesPayload.d.ts.map