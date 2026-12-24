// src/fe/eventListener.ts
//
// Marks a function as an event listener — the runtime (wireOnEvent) builds
// the EventContext and calls the action with it. No wrapper — this is a
// pure tagger, same as mountListener.
//
// Spec-based generics:
//   eventListener<{ row: Calculation }>(({ row }) => ...)
//   eventListener<{ row: Calculation; el: HTMLButtonElement }>(({ row, el }) => ...)
//   eventListener<{ args: [string, number] }>(({ args }) => ...)
//   eventListener((ctx) => ...)

import type {
  Action,
  EventContext,
  EventListenerSpec,
  ResolveSpecEl,
  ResolveSpecRow,
  ResolveSpecArgs,
} from '../types.ts'

export function eventListener<S extends EventListenerSpec = {}>(
  fn: (ctx: EventContext<ResolveSpecEl<S>, ResolveSpecRow<S>, ResolveSpecArgs<S>>) => void,
): Action<[EventContext<ResolveSpecEl<S>, ResolveSpecRow<S>, ResolveSpecArgs<S>>], void> {
  return Object.assign(fn, { __kind: 'action' as const }) as Action<
    [EventContext<ResolveSpecEl<S>, ResolveSpecRow<S>, ResolveSpecArgs<S>>],
    void
  >
}
