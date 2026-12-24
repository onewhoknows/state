// src/be/setHtml.ts
//
// Bind innerHTML to a Signal<string> | Computed<string>. On wire and on every
// change, the element's innerHTML is replaced. Any data-state-* attributes
// inside the inserted HTML are automatically wired (via a wireTree walk of
// the new descendants) — so Hono-rendered HTML injected via setHtml keeps
// working: nested setText, setAttribute, onEvent, setSignal, etc.

import type { Signal, Computed, EachField } from '../fe/types.ts'
import { getId } from './ids.ts'

export function setHtml(
  source: Signal<string> | Computed<string> | EachField<string>,
): { 'data-state-html': string } {
  return { 'data-state-html': getId(source, 'setHtml') }
}
