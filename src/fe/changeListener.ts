// src/fe/changeListener.ts
//
// Reactive side-effect listener. On first call (from wireOnChange) it runs
// withTracking to collect signal dependencies, subscribes to each, and
// returns unsubscribe handles (stored on the element by wireOnChange for
// HMR rewire). Subsequent calls just fire fn.
//
// Public type is `Action<[ChangeContext], void>` — the unsubscribe return
// value is a runtime detail consumed by wireOnChange via a cast. Consumers
// don't see the (() => void)[] in the type.
//
// Spec-based generics:
//   changeListener<{ row: Calculation }>(({ row, ... }) => ...)
//   changeListener<{ el: HTMLDivElement }>(({ el }) => ...)
//   changeListener((ctx) => ...)

import { withTracking } from './tracking.ts'
import { makeDomContext } from './makeDomContext.ts'
import type {
  Action,
  ChangeContext,
  ChangeListenerSpec,
  ResolveSpecEl,
  ResolveSpecRow,
  ResolveSpecArgs,
  Source,
} from '../types.ts'

export function changeListener<S extends ChangeListenerSpec = {}>(
  fn: (ctx: ChangeContext<ResolveSpecEl<S>, ResolveSpecRow<S>, ResolveSpecArgs<S>>) => void,
): Action<[ChangeContext<ResolveSpecEl<S>, ResolveSpecRow<S>, ResolveSpecArgs<S>>], void> {
  let isSetup = false

  const wrapped = (
    ctx: ChangeContext<ResolveSpecEl<S>, ResolveSpecRow<S>, ResolveSpecArgs<S>>,
  ): (() => void)[] => {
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
        const domCtx = makeDomContext(ctx.el)
        fn({
          ...domCtx,
          row: ctx.row,
          args: ctx.args,
          el: ctx.el,
          __isChangeContext: true,
        } as ChangeContext<ResolveSpecEl<S>, ResolveSpecRow<S>, ResolveSpecArgs<S>>)
      })
      unsubs.push(unsub)
    }
    return unsubs
  }

  return Object.assign(wrapped, { __kind: 'action' as const }) as Action<
    [ChangeContext<ResolveSpecEl<S>, ResolveSpecRow<S>, ResolveSpecArgs<S>>],
    void
  >
}
