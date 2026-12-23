// src/fe/mountListener.ts

import type { Action, MountContext } from './types.ts'

export function mountListener<A extends any[] = [], R = void>(
  fn: (context: MountContext, ...args: A) => R,
): Action<[MountContext, ...A], R> {
  return Object.assign(fn, { __kind: 'action' as const }) as Action<[MountContext, ...A], R>
}
