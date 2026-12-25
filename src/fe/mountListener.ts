// src/fe/mountListener.ts
//
// Marks a function as a mount listener — wireOnMount builds the MountContext
// and calls the action with it. Spec-based generics (identical shape to
// eventListener).
//
// Spec-based generics:
//   mountListener<{ row: Calculation }>(({ row }) => ...)
//   mountListener<{ row: Calculation; args: [string] }>(({ row, args }) => ...)
//   mountListener<{ el: HTMLButtonElement }>(({ el }) => ...)
//   mountListener((ctx) => ...)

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
