// src/be/onChange.ts

import type { Action, ChangeContext, EachItemAccessor } from '../types.ts'
import { getId } from './ids.ts'

// ─── Overload 1: no feEachItem ─────────────────────────────────────────────

export function onChange<
  E extends Element,
  A extends Record<string, unknown> = Record<string, unknown>,
>(
  listener: Action<[ChangeContext<E, unknown, A>], void>,
  config?: { beArgs?: A; feEachItem?: never },
): { 'data-state-on-change': string }

// ─── Overload 2: with feEachItem ───────────────────────────────────────────

export function onChange<
  E extends Element,
  T,
  A extends Record<string, unknown> = Record<string, unknown>,
>(
  listener: Action<[ChangeContext<E, T, A>], void>,
  config: { feEachItem: EachItemAccessor<T>; beArgs?: A },
): { 'data-state-on-change': string }

// ─── Implementation ─────────────────────────────────────────────────

export function onChange(
  listener: Action<[ChangeContext<any, any, any>], void>,
  config?: { feEachItem?: EachItemAccessor<unknown>; beArgs?: Record<string, unknown> },
): { 'data-state-on-change': string } {
  const payload: Record<string, unknown> = {
    id: getId(listener, 'onChange'),
  }
  if (config?.feEachItem !== undefined) payload.feEachItem = true
  if (config?.beArgs && Object.keys(config.beArgs).length > 0) payload.beArgs = config.beArgs
  return { 'data-state-on-change': JSON.stringify(payload) }
}
