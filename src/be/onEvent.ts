// src/be/onEvent.ts
//
// The one way to wire a DOM event. Event name is any string; known DOM events
// (via GlobalEventHandlersEventMap) narrow the event parameter type — `click`
// gives MouseEvent, `keydown` gives KeyboardEvent. Custom event names fall
// back to Event. Element type is inferred from the action's signature via
// contravariance.
//
// Args + listener options come through one config object:
//   onEvent('click', action)
//   onEvent('click', action, { args: [id] })
//   onEvent('scroll', action, { options: { passive: true } })
//   onEvent('click', action, { args: [id], options: { once: true } })
//
// `signal` in options is not supported — AbortSignal isn't JSON-serializable.

import type { Action, EventFor, KnownEventName } from '../fe/types.ts'
import { getId } from './ids.ts'

export type ListenerOptions = Omit<AddEventListenerOptions, 'signal'>

export type OnEventOptions<A extends any[]> = {
  /** Args passed to the action after the event. Must be JSON-serializable. */
  args?: A
  /** DOM listener options — object or boolean (like addEventListener). */
  options?: ListenerOptions | boolean
}

export function onEvent<
  E extends Element,
  N extends KnownEventName | (string & {}),
  A extends any[] = [],
>(
  eventName: N,
  action: Action<[EventFor<E, N>, ...A]>,
  config?: OnEventOptions<A>,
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

  return {
    [`data-state-on-${eventName}`]: JSON.stringify(payload),
  } as { [K in `data-state-on-${N}`]: string }
}
