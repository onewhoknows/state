// src/be/onEvent.ts

import { getId } from './ids.ts'
import type { Action, EventContext, KnownEventName, EachItemAccessor, ListenerOptions } from '../types.ts'

// Overload 1: no feEachItem
export function onEvent<
  E extends Element,
  N extends KnownEventName | (string & {}),
  A extends Record<string, unknown> = Record<string, unknown>,
>(
  eventName: N,
  action: Action<[EventContext<E, unknown, A>], void>,
  config?: { beArgs?: A; options?: ListenerOptions | boolean; feEachItem?: never },
): { [K in `data-state-on-${N}`]: string }

// Overload 2: with feEachItem
//
// `T` binds to the action's `R` (context.feEachItem) — after
// ResolveSpecFeEachItem auto-wraps, this is `EachItemAccessor<Item>`.
// The config's `feEachItem` must be the same accessor type, so both
// inference sites agree.
export function onEvent<
  E extends Element,
  N extends KnownEventName | (string & {}),
  T,
  A extends Record<string, unknown> = Record<string, unknown>,
>(
  eventName: N,
  action: Action<[EventContext<E, T, A>], void>,
  config: { feEachItem: T; beArgs?: A; options?: ListenerOptions | boolean },
): { [K in `data-state-on-${N}`]: string }

// Implementation
export function onEvent(
  eventName: string,
  action: Action<[EventContext<any, any, any>], void>,
  config?: {
    beArgs?: Record<string, unknown>
    options?: ListenerOptions | boolean
    feEachItem?: EachItemAccessor<unknown>
  },
): Record<string, string> {
  const payload: Record<string, unknown> = {
    id: getId(action, 'onEvent'),
    beArgs: config?.beArgs ?? {},
  }

  const opts = config?.options
  if (opts !== undefined) {
    if (typeof opts === 'boolean') {
      if (opts) payload.options = { capture: true }
    } else if (Object.keys(opts).length > 0) {
      payload.options = opts
    }
  }

  if (config?.feEachItem !== undefined) {
    payload.feEachItem = true
  }
  return { [`data-state-on-${eventName}`]: JSON.stringify(payload) }
}
