import type { SetAttributePayload, StateNode } from '../types.ts'
import { readAttr } from './readAttr.ts'

/** Read and parse `data-state-attribute`. */
export function getSetAttribute(node: StateNode): SetAttributePayload | null {
  const raw = readAttr(node, 'data-state-attribute')
  if (raw === null) return null
  try {
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return null
    return parsed as SetAttributePayload
  } catch {
    return null
  }
}
