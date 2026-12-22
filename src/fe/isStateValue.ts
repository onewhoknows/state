// src/fe/isStateValue.ts
//
// True when `val` is a non-null object or function — the first gate before
// checking for `__kind` / `__id`. Signals are objects, actions are functions;
// both pass this check. Primitives and null are rejected.

export function isStateValue(val: unknown): val is object {
  return val !== null && (typeof val === 'object' || typeof val === 'function')
}
