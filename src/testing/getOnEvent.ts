import type { OnEventPayload, StateNode } from '../types.ts'
import { readAttr } from './readAttr.ts'

/** Read and parse `data-state-on-<eventName>`. Returns null if absent or invalid. */
export function getOnEvent(node: StateNode, eventName: string): OnEventPayload | null {
  const raw = readAttr(node, `data-state-on-${eventName}`)
  if (raw === null) return null
  try {
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return null
    return parsed as OnEventPayload
  } catch {
    return null
  }
}
