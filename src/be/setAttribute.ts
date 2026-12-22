// src/be/setAttribute.ts
//
// Boolean-conditional attribute binding. Two value forms:
//   - static string: setAttribute(cond, 'class', 'positive')
//   - dynamic signal/computed: setAttribute(cond, 'title', computed(() => 'hi ' + name.get()))
//
// Static payload:  { condition: 'id', name: 'class', value: 'positive' }
// Dynamic payload: { condition: 'id', name: 'title', valueSignal: 'signalId' }

import type { Signal, Computed } from '../fe/types.ts'
import { getId } from './ids.ts'

export function setAttribute(
  condition: Signal<boolean> | Computed<boolean>,
  name: string,
  value: string,
): { 'data-state-attribute': string }

export function setAttribute(
  condition: Signal<boolean> | Computed<boolean>,
  name: string,
  value: Signal<string> | Computed<string>,
): { 'data-state-attribute': string }

export function setAttribute(
  condition: Signal<boolean> | Computed<boolean>,
  name: string,
  value: string | Signal<string> | Computed<string>,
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
