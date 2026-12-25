// src/fe/changeListener.ts

import { withTracking } from './tracking.ts'
import { makeDomContext } from './makeDomContext.ts'
import type {
  Action,
  ChangeContext,
  ChangeListenerSpec,
  ResolveSpecEl,
  Source,
  ResolveSpecBeArgs,
  ResolveSpecFeEachItem,
} from '../types.ts'

export function changeListener<S extends ChangeListenerSpec = {}>(
  fn: (ctx: ChangeContext<ResolveSpecEl<S>, ResolveSpecFeEachItem<S>, ResolveSpecBeArgs<S>>) => void,
): Action<[ChangeContext<ResolveSpecEl<S>, ResolveSpecFeEachItem<S>, ResolveSpecBeArgs<S>>], void> {
  let isSetup = false

  const wrapped = (
    ctx: ChangeContext<ResolveSpecEl<S>, ResolveSpecFeEachItem<S>, ResolveSpecBeArgs<S>>,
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
          feEachItem: ctx.feEachItem,
          beArgs: ctx.beArgs,
          el: ctx.el,
          __isChangeContext: true,
        } as ChangeContext<ResolveSpecEl<S>, ResolveSpecFeEachItem<S>, ResolveSpecBeArgs<S>>)
      })
      unsubs.push(unsub)
    }
    return unsubs
  }

  return Object.assign(wrapped, { __kind: 'action' as const }) as Action<
    [ChangeContext<ResolveSpecEl<S>, ResolveSpecFeEachItem<S>, ResolveSpecBeArgs<S>>],
    void
  >
}
