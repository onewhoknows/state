// src/be/setText.ts

import { getId } from './ids.ts'
import type { Signal, Computed, EachField, PropSignal } from '../types.ts'

export function setText<T>(
  source: Signal<T> | Computed<T> | EachField<T> | PropSignal<T>,
): { 'data-state-text': string } {
  return { 'data-state-text': getId(source, 'setText') }
}
