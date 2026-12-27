// src/fe/mountListener.ts

import type {
  Action,
  MountContext,
  MountListenerSpec,
  ResolveSpecBeArgs,
  ResolveSpecFeEachItem,
  ResolveSpecEl,  
} from '../types.ts'

export function mountListener<S extends MountListenerSpec = {}>(
  fn: (ctx: MountContext<ResolveSpecEl<S>, ResolveSpecFeEachItem<S>, ResolveSpecBeArgs<S>>) => void,
): Action<[MountContext<ResolveSpecEl<S>, ResolveSpecFeEachItem<S>, ResolveSpecBeArgs<S>>], void> {
  return Object.assign(fn, { __kind: 'action' as const }) as Action<[MountContext<ResolveSpecEl<S>, ResolveSpecFeEachItem<S>, ResolveSpecBeArgs<S>>], void>
}
