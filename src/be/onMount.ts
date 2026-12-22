// src/be/onMount.ts
//
// Bind a mount listener (FE: `mountListener`) to an element. The runtime
// runs the action immediately when `wireElement` processes this element —
// passing `{ doc, win, html, body, el }` as the first arg (el = this element).
//
// Usage:
//   <div {...onMount(calculator.install)}>...</div>
//
// The action never runs on an event — it's a page-load side effect. Useful
// for document-level click delegation, window resize listeners, etc.

import type { Action } from '../fe/types.ts'
import type { MountContext } from '../fe/mountListener.ts'
import { getId } from './ids.ts'

export type OnMountOptions<A extends any[] = []> = {
  /** Args passed to the action after the MountContext. Must be JSON-serializable. */
  args?: A
}

export function onMount<A extends any[] = []>(
  action: Action<[MountContext, ...A]>,
  config?: OnMountOptions<A>,
): { 'data-state-on-mount': string } {
  const payload: Record<string, unknown> = {
    id: getId(action, 'onMount'),
    args: config?.args ?? [],
  }
  return {
    'data-state-on-mount': JSON.stringify(payload),
  }
}
