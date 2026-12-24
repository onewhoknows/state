// state/src/be/setAttribute.ts

import type { Signal, Computed, EachField } from '../fe/types.ts'
import { getId } from './ids.ts'

export function setAttribute(
  condition: Signal<boolean> | Computed<boolean> | EachField<boolean>,
  name: string,
  value: string,
): { 'data-state-attribute': string }

export function setAttribute(
  condition: Signal<boolean> | Computed<boolean> | EachField<boolean>,
  name: string,
  value: Signal<string> | Computed<string> | EachField<string>,
): { 'data-state-attribute': string }

export function setAttribute(
  condition: Signal<boolean> | Computed<boolean> | EachField<boolean>,
  name: string,
  value: string | Signal<string> | Computed<string> | EachField<string>,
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
