import type { StateNode } from '../types.ts'
import { readAttr } from './readAttr.ts'

/** Read `data-state-text` — the signal id bound to textContent. */
export function getSetText(node: StateNode): string | null {
  return readAttr(node, 'data-state-text')
}
