// src/fe/subscribers.ts
//
// Side-channel for reading a signal/computed's subscriber set.
// The WeakMap keeps the public Signal/Computed types clean — no `_subscribers()`
// method, no exposed Set. Only internal code (transferSignals) uses this.
//
// `attachSubscribers` is called by signal() and computed() at construction.
// `getSubscribers` is called by transferSignals during HMR.

import type { Signal, Computed } from '../types.ts'

type Sub = (v: any) => void
type Source = Signal<any> | Computed<any>

const SUBSCRIBERS = new WeakMap<Source, Set<Sub>>()
const EMPTY_SET: ReadonlySet<Sub> = new Set()

export function attachSubscribers(source: Source, set: Set<Sub>): void {
  SUBSCRIBERS.set(source, set)
}

export function getSubscribers(source: Source): ReadonlySet<Sub> {
  return SUBSCRIBERS.get(source) ?? EMPTY_SET
}
