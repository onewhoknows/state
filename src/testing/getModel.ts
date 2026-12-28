import type { StateNode } from '../types.ts'
import { readAttr } from './readAttr.ts'

/** Read `data-state-model` — the signal id bound to the input. */
export function getModel(node: StateNode): string | null {
  return readAttr(node, 'data-state-model')
}
