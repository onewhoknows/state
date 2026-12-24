// src/be/onEvent.ts
//
// The one way to wire a DOM event. Event name is any string; known DOM events
// (via GlobalEventHandlersEventMap) narrow the event parameter type — `click`
// gives MouseEvent, `keydown` gives KeyboardEvent.
//
// Config object — three independent optional fields:
//   args     — extra args passed after the event: (event, ...args)
//   options  — addEventListener options: { passive, capture, once }
//   row      — RowAccessor<T> from `each()`'s render callback. When present,
//              the runtime resolves the current item from the enclosing
//              each wrapper at click time and passes it as the 2nd arg:
//              (event, item, ...args). Solves the "item changed since SSR"
//              staleness problem — fresh item on every click.
//
// TypeScript enforcement:
//   - `row` requires the action to accept a 2nd parameter (the item)
//   - No `row` means the action takes (event, ...args) — no item
//   - With `row`, `args` match the action's 3rd+ parameters
//   - `row` in the config is discriminated via `row?: never` on the no-row overload

import type { Action, EventFor, KnownEventName, RowAccessor } from '../fe/types.ts'
import { getId } from './ids.ts'

export type ListenerOptions = Omit<AddEventListenerOptions, 'signal'>

export type OnEventOptions<A extends any[]> = {
  /** Args passed to the action after the event. Must be JSON-serializable. */
  args?: A
  /** DOM listener options — object or boolean (like addEventListener). */
  options?: ListenerOptions | boolean
  /** Row accessor for dynamic item resolution at click time. */
  row?: RowAccessor<any>
}

// ─── Overload 1: no row — action is (event, ...args) ────────────────

export function onEvent<
  E extends Element,
  N extends KnownEventName | (string & {}),
  A extends any[] = [],
>(
  eventName: N,
  action: Action<[EventFor<E, N>, ...A]>,
  config?: { args?: A, options?: ListenerOptions | boolean, row?: never },
): { [K in `data-state-on-${N}`]: string }

// ─── Overload 2: with row — action is (event, item, ...args) ────────

export function onEvent<
  E extends Element,
  N extends KnownEventName | (string & {}),
  T,
  A extends any[] = [],
>(
  eventName: N,
  action: Action<[EventFor<E, N>, T, ...A]>,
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
  A extends any[] = [],
>(
  eventName: N,
  action: Action<[EventFor<E, N>, ...A]>,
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
