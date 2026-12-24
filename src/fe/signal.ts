// src/fe/signal.ts

import { track } from './tracking.ts'
import { flushScheduler } from './scheduler.ts'
import { attachSubscribers } from './subscribers.ts'
import { shouldDefer, deferNotify } from './batch.ts'
import { makeDomContext } from './makeDomContext.ts'
import { readPersist } from './persist/readPersist.ts'
import { writePersist } from './persist/writePersist.ts'
import { createPersist } from './persist/createPersist.ts'
import { registerPersistKey } from './persist/registerPersistKey.ts'
import type { Signal, SignalOptions, UpdateContext } from '../types.ts'

/**
 * Create a reactive signal.
 *
 * @param initial Initial value. Must be JSON-serializable for SSR.
 * @param options Persistence: `{ localStorage: 'key' }` or `{ sessionStorage: 'key' }`.
 *
 * ## DOM-derived initial values
 *
 * For a signal whose initial value comes from the DOM (theme, width,
 * prefers-reduced-motion, etc.), use `mountListener`:
 *
 * ```typescript
 * export const theme = signal('light')
 *
 * export const initTheme = mountListener(({ doc }) => {
 *   theme.set(doc.documentElement.dataset.theme ?? 'light')
 * })
 * ```
 *
 * ```tsx
 * <html {...onMount(theme.initTheme)}>
 * ```
 *
 * `'light'` renders on the server. `initTheme` overrides with the actual
 * DOM value on the client. SSR-safe, explicit, no new API.
 *
 * ## Why not `signal(factory)`
 *
 * `signal(() => 42)` is ambiguous — is the value the function, or the
 * result of calling it? TypeScript can't disambiguate. A separate
 * `signal.lazy(fn, ssrFallback)` API would solve this but also needs
 * decisions about SSR/hydrate ordering (does the server serialize the
 * fallback, or the lazy-computed value?). Not worth the complexity for
 * the common case — `mountListener` handles it with existing primitives.
 */
export function signal<T>(initial: T, options?: SignalOptions): Signal<T> {
  let value = initial
  const subscribers = new Set<(v: T) => void>()
  const persist = options ? createPersist(options) : undefined

  if (persist) {
    const stored = readPersist(persist)
    if (stored !== undefined) value = stored as T
  }

  const s: Signal<T> = {
    __kind: 'signal',

    get: () => { track(s); return value },

    set: (newValue) => {
      if (Object.is(newValue, value)) return
      value = newValue
      if (persist) writePersist(persist, value)
      if (shouldDefer()) {
        deferNotify(s)
      } else {
        for (const fn of Array.from(subscribers)) fn(value)
        flushScheduler()
      }
    },

    update: (fn) => {
      const ctx: UpdateContext<T> = { ...makeDomContext(), value, __isUpdateContext: true }
      s.set(fn(ctx))
    },

    subscribe: (fn) => {
      subscribers.add(fn)
      fn(value)
      return () => { subscribers.delete(fn) }
    },

    untrack: () => value,
  }

  attachSubscribers(s, subscribers as Set<(v: any) => void>)
  if (persist) {
    registerPersistKey(persist.key, s as Signal<unknown>, initial)
  }
  return s
}
