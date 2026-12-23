// src/fe/changeListener.ts
//
// Reactive side-effect listener. Runs once when wired (via `onChange` in a
// .tsx) — with tracking, collecting every signal/computed read into its
// dependency set. Subscribes to each. On any dep change, re-runs fn with a
// fresh ChangeContext.
//
// Returns the unsubscribe handles from the wired call, so `wireOnChange` can
// store them on the element for HMR re-wiring — `rewireChangeListeners`
// detaches old subscriptions before re-wiring with the new HMR'd listener.

import { withTracking } from './tracking.ts'
import { makeDomContext } from './makeDomContext.ts'
import type { Action, ChangeContext, Source } from './types.ts'

export function changeListener(
  fn: (ctx: ChangeContext) => void,
): Action<[ChangeContext], (() => void)[]> {
  let isSetup = false

  const wrapped = (ctx: ChangeContext): (() => void)[] => {
    if (isSetup) {
      fn(ctx)
      return []
    }
    isSetup = true

    const tracked = new Set<Source>()
    withTracking(() => fn(ctx), tracked)

    const unsubs: (() => void)[] = []
    for (const dep of tracked) {
      let isInitial = true
      const unsub = dep.subscribe(() => {
        if (isInitial) { isInitial = false; return }
        fn(makeDomContext(ctx.el) as ChangeContext)
      })
      unsubs.push(unsub)
    }
    return unsubs
  }

  return Object.assign(wrapped, { __kind: 'action' as const }) as Action<[ChangeContext], (() => void)[]>
}
