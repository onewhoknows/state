// src/fe/eventListener.ts

import type {
  Action,
  EventContext,
  EventListenerSpec,
  ResolveSpecEl,
  ResolveSpecEachItem,
  ResolveSpecBeArgs,
} from '../types.ts'


export function eventListener<S extends EventListenerSpec = {}>(
  fn: (ctx: EventContext<ResolveSpecEl<S>, ResolveSpecEachItem<S>, ResolveSpecBeArgs<S>>) => void,
): Action<[EventContext<ResolveSpecEl<S>, ResolveSpecEachItem<S>, ResolveSpecBeArgs<S>>], void> {
  return Object.assign(fn, { __kind: 'action' as const }) as Action<
    [EventContext<ResolveSpecEl<S>, ResolveSpecEachItem<S>, ResolveSpecBeArgs<S>>],
    void
  >
}
