// src/fe/eventListener.ts

import type {
  Action,
  EventContext,
  EventListenerSpec,
  ResolveSpecEl,
  ResolveSpecFeEachItem,
  ResolveSpecBeArgs,
} from '../types.ts'


export function eventListener<S extends EventListenerSpec = {}>(
  fn: (ctx: EventContext<ResolveSpecEl<S>, ResolveSpecFeEachItem<S>, ResolveSpecBeArgs<S>>) => void,
): Action<[EventContext<ResolveSpecEl<S>, ResolveSpecFeEachItem<S>, ResolveSpecBeArgs<S>>], void> {
  return Object.assign(fn, { __kind: 'action' as const }) as Action<
    [EventContext<ResolveSpecEl<S>, ResolveSpecFeEachItem<S>, ResolveSpecBeArgs<S>>],
    void
  >
}
