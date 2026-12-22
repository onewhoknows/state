// src/be/setSignal.ts
//
// Push a Hono value (server) into a signal (client) via a per-element binding.
// Replaces the earlier global-overrides pattern — like directives, the value
// travels with the element that needs it. Multiple `setSignal` calls on the
// same element are fine (each keyed by its own signal id); repeated calls for
// the same signal follow last-wins.
//
// BE:
//   <button {...setSignal(home.name, name)} {...onEvent('click', home.greet)}>
// Hono:
//   app.get('/', c => c.render(<Example name="Alice" />))
// On wire, home.name is set to 'Alice' before other bindings subscribe.

import type { Signal } from '../fe/types.ts'
import { getId } from './ids.ts'

export function setSignal<T>(
  signal: Signal<T>,
  value: T,
): Record<string, string> {
  const id = getId(signal, 'setSignal')
  return {
    [`data-state-set-${id}`]: JSON.stringify(value),
  }
}
