// src/testing/getOnEvent.ts

import type { OnEventPayload } from '../types.ts'

/** Read and parse `data-state-on-<eventName>`. Returns null if absent or invalid. */
export function getOnEvent(el: Element, eventName: string): OnEventPayload | null {
  const raw = el.getAttribute(`data-state-on-${eventName}`)
  if (raw === null) return null
  try {
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return null
    return parsed as OnEventPayload
  } catch {
    return null
  }
}
