// state/src/testing/getOnChange.ts

import type { OnChangePayload } from '../types.ts'

/** Read and parse `data-state-on-change`. */
export function getOnChange(el: Element): OnChangePayload | null {
  const raw = el.getAttribute('data-state-on-change')
  if (raw === null) return null
  try {
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return null
    return parsed as OnChangePayload
  } catch {
    return null
  }
}
