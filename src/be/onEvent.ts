// src/be/onEvent.ts

import type { Action, EventBag, EventFor, KnownEventName, RowAccessor } from '../fe/types.ts'
import { getId } from './ids.ts'

export type ListenerOptions = Omit<AddEventListenerOptions, 'signal'>

export type OnEventOptions<A extends any[]> = {
  args?: A
  options?: ListenerOptions | boolean
  row?: RowAccessor<any>
}

// ─── Overload 1: no row ─────────────────────────────────────────────

export function onEvent<
  E extends Element,
  N extends KnownEventName | (string & {}),
  A extends any[] = unknown[],
>(
  eventName: N,
  action: Action<[EventFor<E, N>, EventBag<unknown, A>], void>,
  config?: { args?: A; options?: ListenerOptions | boolean; row?: never },
): { [K in `data-state-on-${N}`]: string }

// ─── Overload 2: with row ───────────────────────────────────────────

export function onEvent<
  E extends Element,
  N extends KnownEventName | (string & {}),
  T,
  A extends any[] = unknown[],
>(
  eventName: N,
  action: Action<[EventFor<E, N>, EventBag<T, A>], void>,
  config: {
    row: RowAccessor<T>
    args?: A
    options?: ListenerOptions | boolean
  },
): { [K in `data-state-on-${N}`]: string }

// ─── Implementation ─────────────────────────────────────────────────

export function onEvent<
  E extends Element,
  N extends KnownEventName | (string & {}),
  A extends any[] = unknown[],
>(
  eventName: N,
  action: Action<[EventFor<E, N>, EventBag<unknown, A>], void>,
  config?: {
    args?: A
    options?: ListenerOptions | boolean
    row?: RowAccessor<unknown>
  },
): { [K in `data-state-on-${N}`]: string } {
  const payload: Record<string, unknown> = {
    id: getId(action, 'onEvent'),
    args: config?.args ?? [],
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
  } as { [K in `data-state-on-${N}`]: string }
}
