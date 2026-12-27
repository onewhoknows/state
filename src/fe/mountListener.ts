// src/fe/mountListener.ts

import type {
  Action,
  EventContext,
  MountListenerSpec,
  ResolveSpecBeArgs,
  ResolveSpecFeEachItem,
  ResolveSpecEl,  
} from '../types.ts'

export function mountListener<S extends MountListenerSpec = {}>(
  fn: (ctx: EventContext<ResolveSpecEl<S>, ResolveSpecFeEachItem<S>, ResolveSpecBeArgs<S>>) => void,
): Action<[EventContext<ResolveSpecEl<S>, ResolveSpecFeEachItem<S>, ResolveSpecBeArgs<S>>], void> {
  return Object.assign(fn, { __kind: 'action' as const }) as Action<[EventContext<ResolveSpecEl<S>, ResolveSpecFeEachItem<S>, ResolveSpecBeArgs<S>>], void>
}
