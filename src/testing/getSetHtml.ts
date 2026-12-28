import type { StateNode } from '../types.ts'
import { readAttr } from './readAttr.ts'

/** Read `data-state-html` — the signal id bound to innerHTML. */
export function getSetHtml(node: StateNode): string | null {
  return readAttr(node, 'data-state-html')
}
