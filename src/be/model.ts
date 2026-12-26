// src/be/model.ts

import type { Signal, EachField, PropSignal } from '../types.ts'
import { getId } from './ids.ts'

export function model(
  signal: Signal<string> | EachField<string> | PropSignal<string>,
): { 'data-state-model': string } {
  return { 'data-state-model': getId(signal, 'model') }
}
