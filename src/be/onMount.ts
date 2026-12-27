// state/src/be/onMount.ts

import { getId } from './ids.ts'
import type { Action, MountContext, EachItemAccessor } from '../types.ts'

export function onMount<
  E extends Element,
  A extends Record<string, unknown> = Record<string, unknown>,
>(
  action: Action<[MountContext<E, unknown, A>], void>,
  config?: { beArgs?: A; feEachItem?: never },
): { 'data-state-on-mount': string }

export function onMount<
  E extends Element,
  T,
  A extends Record<string, unknown> = Record<string, unknown>,
>(
  action: Action<[MountContext<E, T, A>], void>,
  config: { feEachItem: EachItemAccessor<T>; beArgs?: A },
): { 'data-state-on-mount': string }

export function onMount(
  action: Action<[MountContext<any, any, any>], void>,
  config?: { beArgs?: Record<string, unknown>; feEachItem?: EachItemAccessor<unknown> },
): { 'data-state-on-mount': string } {
  const payload: Record<string, unknown> = {
    id: getId(action, 'onMount'),
    beArgs: config?.beArgs ?? {},
  }

  if (config?.feEachItem !== undefined) {
    payload.feEachItem = true
  }

  return { 'data-state-on-mount': JSON.stringify(payload) }
}
