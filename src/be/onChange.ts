// src/be/onChange.ts

import type { Action, ChangeContext, EachItemAccessor } from '../types.ts'
import { getId } from './ids.ts'

// ─── Overload 1: no row ─────────────────────────────────────────────

export function onChange<
  E extends Element,
  A extends Record<string, unknown> = Record<string, unknown>,
>(
  listener: Action<[ChangeContext<E, unknown, A>], void>,
  config?: { args?: A; row?: never },
): { 'data-state-on-change': string }

// ─── Overload 2: with row ───────────────────────────────────────────

export function onChange<
  E extends Element,
  T,
  A extends Record<string, unknown> = Record<string, unknown>,
>(
  listener: Action<[ChangeContext<E, T, A>], void>,
  config: { row: EachItemAccessor<T>; args?: A },
): { 'data-state-on-change': string }

// ─── Implementation ─────────────────────────────────────────────────

export function onChange(
  listener: Action<[ChangeContext<any, any, any>], void>,
  config?: { row?: EachItemAccessor<unknown>; args?: Record<string, unknown> },
): { 'data-state-on-change': string } {
  const payload: Record<string, unknown> = {
    id: getId(listener, 'onChange'),
  }
  if (config?.row !== undefined) payload.row = true
  if (config?.args && Object.keys(config.args).length > 0) payload.args = config.args
  return { 'data-state-on-change': JSON.stringify(payload) }
}
