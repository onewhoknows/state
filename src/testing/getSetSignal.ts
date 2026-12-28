import type { StateNode } from '../types.ts'
import { readAttr } from './readAttr.ts'

/**
 * Read `data-state-set-<id>` and parse its JSON value. The signal id is a
 * required second argument since the attribute name is dynamic per signal.
 */
export function getSetSignal(node: StateNode, id: string): unknown | null {
  const raw = readAttr(node, `data-state-set-${id}`)
  if (raw === null) return null
  try { return JSON.parse(raw) } catch { return raw }
}
