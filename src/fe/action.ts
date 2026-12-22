// src/fe/action.ts
//
// Action<A>: a function with a __kind marker.
//
// The marker lets the runtime distinguish "this is an action" from "this is
// some arbitrary function reference" when it walks the compiled proxy. The
// type signature A is what the BE bindings check against — `onInput` accepts
// `Action<[EventWith<HTMLInputElement>]>`, `onClick` accepts
// `Action<[EventWith<HTMLElement>]>`. Contravariance gives you the "wrong
// element" compile error for free.
//
// `Object.assign` mutates the input function to attach __kind. For arrow
// functions passed inline to `action(...)`, this is the only reference to
// the function, so mutation is safe. Do not pass a shared function to
// `action()` twice.

import type { Action } from './types.ts'

export function action<A extends any[], R = unknown>(
  fn: (...args: A) => R,
): Action<A, R> {
  return Object.assign(fn, { __kind: 'action' as const }) as Action<A, R>
}
