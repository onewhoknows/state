// src/be/setText.ts
//
// Binds `textContent` to a signal or computed. The client runtime subscribes
// to the source and sets `el.textContent = String(value)` on every change.
//
// Accepts Signal<T> | Computed<T> for any T — the runtime stringifies. This
// is the simplest binding for displaying a value.

import type { Signal, Computed, EachField } from '../fe/types.ts'
import { getId } from './ids.ts'

export function setText<T>(
  source: Signal<T> | Computed<T> | EachField<T>,
): { 'data-state-text': string } {
  return { 'data-state-text': getId(source, 'setText') }
}
