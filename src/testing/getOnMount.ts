import type { OnMountPayload, StateNode } from '../types.ts'
import { readAttr } from './readAttr.ts'

/** Read and parse `data-state-on-mount`. */
export function getOnMount(node: StateNode): OnMountPayload | null {
  const raw = readAttr(node, 'data-state-on-mount')
  if (raw === null) return null
  try {
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return null
    return parsed as OnMountPayload
  } catch {
    return null
  }
}
