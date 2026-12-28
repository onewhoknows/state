import type { EachConfigPayload, StateNode } from '../types.ts'
import { readAttr } from './readAttr.ts'

/** Read the each-wrapper config: `data-state-each` + `data-state-key`. */
export function getEachConfig(node: StateNode): EachConfigPayload | null {
  const list = readAttr(node, 'data-state-each')
  const key = readAttr(node, 'data-state-key')
  if (list === null || key === null) return null
  return { list, key }
}
