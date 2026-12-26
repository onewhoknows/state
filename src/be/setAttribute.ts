// state/src/be/setAttribute.ts

import { getId } from './ids.ts'
import type { Signal, Computed, EachField, PropSignal } from '../types.ts'

type BooleanSource = Signal<boolean> | Computed<boolean> | EachField<boolean> | PropSignal<boolean>
type StringSource = Signal<string> | Computed<string> | EachField<string> | PropSignal<string>

export function setAttribute(
  condition: BooleanSource,
  name: string,
  value: string,
): { 'data-state-attribute': string }

export function setAttribute(
  condition: BooleanSource,
  name: string,
  value: StringSource,
): { 'data-state-attribute': string }

export function setAttribute(
  condition: BooleanSource,
  name: string,
  value: string | StringSource,
): { 'data-state-attribute': string } {
  const condId = getId(condition, 'setAttribute')
  if (typeof value === 'string') {
    return {
      'data-state-attribute': JSON.stringify({ condition: condId, name, value }),
    }
  }
  return {
    'data-state-attribute': JSON.stringify({
      condition: condId,
      name,
      valueSignal: getId(value, 'setAttribute'),
    }),
  }
}
