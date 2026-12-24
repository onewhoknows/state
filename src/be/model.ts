// src/be/model.ts
//
// Two-way binding for `<input>` and `<textarea>`. On wire, the input's value
// is set from the signal; on `input` event, the signal is set from the input.
// Type-constrained to `Signal<string>` — string inputs only. For numeric
// fields, use `onInput` with an action that parses (e.g. `Number(e.target.value)`).

import type { Signal, EachField } from '../fe/types.ts'
import { getId } from './ids.ts'

export function model(
  signal: Signal<string> | EachField<string>,
): { 'data-state-model': string } {
  return { 'data-state-model': getId(signal, 'model') }
}