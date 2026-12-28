import type { OnChangePayload, StateNode } from '../types.ts'
import { readAttr } from './readAttr.ts'

/** Read and parse `data-state-on-change`. */
export function getOnChange(node: StateNode): OnChangePayload | null {
  const raw = readAttr(node, 'data-state-on-change')
  if (raw === null) return null
  try {
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return null
    return parsed as OnChangePayload
  } catch {
    return null
  }
}
