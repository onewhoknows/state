// src/be/onEvent.ts

import type { Action, EventContext, KnownEventName, RowAccessor, ListenerOptions } from '../types.ts'
import { getId } from './ids.ts'

// ─── Overload 1: no row ─────────────────────────────────────────────

export function onEvent<
  E extends Element,
  N extends KnownEventName | (string & {}),
  A extends Record<string, unknown> = Record<string, unknown>,
>(
  eventName: N,
  action: Action<[EventContext<E, unknown, A>], void>,
  config?: { args?: A; options?: ListenerOptions | boolean; row?: never },
): { [K in `data-state-on-${N}`]: string }

// ─── Overload 2: with row ───────────────────────────────────────────

export function onEvent<
  E extends Element,
  N extends KnownEventName | (string & {}),
  T,
  A extends Record<string, unknown> = Record<string, unknown>,
>(
  eventName: N,
  action: Action<[EventContext<E, T, A>], void>,
  config: { row: RowAccessor<T>; args?: A; options?: ListenerOptions | boolean },
): { [K in `data-state-on-${N}`]: string }

// ─── Implementation ─────────────────────────────────────────────────

export function onEvent(
  eventName: string,
  action: Action<[EventContext<any, any, any>], void>,
  config?: {
    args?: Record<string, unknown>
    options?: ListenerOptions | boolean
    row?: RowAccessor<unknown>
  },
): Record<string, string> {
  const payload: Record<string, unknown> = {
    id: getId(action, 'onEvent'),
    args: config?.args ?? {},
  }

  const opts = config?.options
  if (opts !== undefined) {
    if (typeof opts === 'boolean') {
      if (opts) payload.options = { capture: true }
    } else if (Object.keys(opts).length > 0) {
      payload.options = opts
    }
  }

  if (config?.row !== undefined) {
    payload.row = true
  }

  return {
    [`data-state-on-${eventName}`]: JSON.stringify(payload),
  }
}
