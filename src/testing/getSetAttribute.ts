// state/src/testing/getSetAttribute.ts

import type { SetAttributePayload } from '../types.ts'

/** Read and parse `data-state-attribute`. */
export function getSetAttribute(el: Element): SetAttributePayload | null {
  const raw = el.getAttribute('data-state-attribute')
  if (raw === null) return null
  try {
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return null
    return parsed as SetAttributePayload
  } catch {
    return null
  }
}
