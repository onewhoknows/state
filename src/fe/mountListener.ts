// src/fe/mountListener.ts
//
// Marks a function as a mount listener — runs when the element it's bound to
// (via `onMount` in a .tsx) is wired. Receives a `MountContext` — single
// props object with: args, doc, win, html, body, el.
//
// Spec-based generics — same as eventListener:
//   mountListener<{ args: [string, number] }>(({ args }) => ...)
//   mountListener<{ el: HTMLButtonElement }>(({ el }) => ...)
//   mountListener(({ doc }) => ...)                    — no spec, defaults
//
// wireOnMount builds the full MountContext (including args from onMount's
// payload) and passes it as the single argument. No positional args.

import type {
  Action,
  MountContext,
  MountListenerSpec,
  ResolveMountSpecEl,
  ResolveMountSpecArgs,
} from './types.ts'

export function mountListener<S extends MountListenerSpec = {}>(
  fn: (
    ctx: MountContext<ResolveMountSpecEl<S>, ResolveMountSpecArgs<S>>,
  ) => void,
): Action<[MountContext<ResolveMountSpecEl<S>, ResolveMountSpecArgs<S>>], void> {
  return Object.assign(fn, { __kind: 'action' as const }) as Action<
    [MountContext<ResolveMountSpecEl<S>, ResolveMountSpecArgs<S>>],
    void
  >
}
