// src/be/onChange.ts

import type { Action, ChangeContext } from '../fe/types.ts'
import { getId } from './ids.ts'

export function onChange(
  listener: Action<[ChangeContext], (() => void)[]>,
): { 'data-state-on-change': string } {
  return {
    'data-state-on-change': getId(listener, 'onChange'),
  }
}
