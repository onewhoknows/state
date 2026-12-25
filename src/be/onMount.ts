// state/src/be/onMount.ts

import { getId } from './ids.ts'
import type { Action, MountContext, EachItemAccessor } from '../types.ts'

export function onMount<
  E extends Element,
  A extends Record<string, unknown> = Record<string, unknown>,
>(
  action: Action<[MountContext<E, unknown, A>], void>,
  config?: { args?: A; row?: never },
): { 'data-state-on-mount': string }

export function onMount<
  E extends Element,
  T,
  A extends Record<string, unknown> = Record<string, unknown>,
>(
  action: Action<[MountContext<E, T, A>], void>,
  config: { row: EachItemAccessor<T>; args?: A },
): { 'data-state-on-mount': string }

export function onMount(
  action: Action<[MountContext<any, any, any>], void>,
  config?: { args?: Record<string, unknown>; row?: EachItemAccessor<unknown> },
): { 'data-state-on-mount': string } {
  const payload: Record<string, unknown> = {
    id: getId(action, 'onMount'),
    args: config?.args ?? {},
  }
  if (config?.row !== undefined) payload.row = true
  return { 'data-state-on-mount': JSON.stringify(payload) }
}
