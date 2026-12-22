// src/fe/eventListener.ts

import type { Action } from './types.ts'

export function eventListener<A extends any[], R = void>(
  fn: (...args: A) => R,
): Action<A, R> {
  return Object.assign(fn, { __kind: 'action' as const }) as Action<A, R>
}
