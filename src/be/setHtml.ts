// src/be/setHtml.ts

import { getId } from './ids.ts'
import type { Signal, Computed, EachField, PropSignal } from '../types.ts'

export function setHtml(
  source: Signal<string> | Computed<string> | EachField<string> | PropSignal<string>,
): { 'data-state-html': string } {
  return { 'data-state-html': getId(source, 'setHtml') }
}
