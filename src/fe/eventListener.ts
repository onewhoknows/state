// src/fe/eventListener.ts
//
// Marks a function as an event listener — runs when the signal bound to it
// via `onEvent` (BE) fires. Receives an EventContext — a single props object
// with: event, row, args, doc, win, html, body, el.
//
// ## Spec-based generics
// Instead of positional generics (`<R, E, A>`) — which force placeholders
// when only some parts are typed — eventListener takes a spec object:
//   eventListener<{ row: Calculation }>(({ row }) => ...)
//   eventListener<{ row: Calculation; el: HTMLButtonElement }>(({ row, el }) => ...)
//   eventListener<{ el: HTMLButtonElement }>(({ el }) => ...)
//   eventListener(() => ...)                       — no spec, all defaults
//
// Only specify what you care about. `row` stays unknown unless in the spec.
// The row type must match what `onEvent`'s `row` config provides (checked
// by TypeScript via the Action's EventBag parameter).

import { makeDomContext } from './makeDomContext.ts'
import type {
  Action,
  EventBag,
  EventContext,
  EventWith,
  EventListenerSpec,
  ResolveSpecEl,
  ResolveSpecRow,
  ResolveSpecArgs,
} from './types.ts'

export function eventListener<S extends EventListenerSpec = {}>(
  fn: (
    ctx: EventContext<
      ResolveSpecEl<S>,
      ResolveSpecRow<S>,
      ResolveSpecArgs<S>
    >,
  ) => void,
): Action<
  [
    EventWith<ResolveSpecEl<S>>,
    EventBag<ResolveSpecRow<S>, ResolveSpecArgs<S>>,
  ],
  void
> {
  const wrapped = (
    event: EventWith<ResolveSpecEl<S>>,
    bag: EventBag<ResolveSpecRow<S>, ResolveSpecArgs<S>>,
  ): void => {
    const domCtx = makeDomContext()
    const el =
      (event.currentTarget as unknown as ResolveSpecEl<S> | null) ??
      (domCtx.el as ResolveSpecEl<S>)
    fn({
      doc: domCtx.doc,
      win: domCtx.win,
      html: domCtx.html,
      body: domCtx.body,
      el,
      event,
      row: bag.row as ResolveSpecRow<S>,
      args: bag.args as ResolveSpecArgs<S>,
    })
  }
  return Object.assign(wrapped, { __kind: 'action' as const }) as Action<
    [
      EventWith<ResolveSpecEl<S>>,
      EventBag<ResolveSpecRow<S>, ResolveSpecArgs<S>>,
    ],
    void
  >
}
