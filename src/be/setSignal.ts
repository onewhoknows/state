// src/be/setSignal.ts

import { getId } from './ids.ts'
import type { Signal, PropSignal } from '../types.ts'

export function setSignal<T>(
  signal: Signal<T> | PropSignal<T>,
  value: T,
): Record<string, string> {
  const id = getId(signal, 'setSignal')
  return {
    [`data-state-set-${id}`]: JSON.stringify(value),
  }
}
