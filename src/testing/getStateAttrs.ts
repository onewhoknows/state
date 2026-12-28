// src/testing/getStateAttrs.ts

import type { StateNode, Vnode } from '../types.ts'
import { readAttr } from './readAttr.ts'

const STATE_ATTR_PREFIXES = ['data-state-', 'data-each-'] as const

/**
 * Implementation markers — added by wireElement after wiring, not user-authored.
 * Excluded from `getStateAttrs` so its output reflects only user-declared
 * bindings. To verify wiring happened, use `el.hasAttribute('data-state-wired')`.
 */
const IGNORED_ATTRS = new Set([
  'data-state-wired',
  'data-state-on-change-wired',
])

function isStateAttr(name: string): boolean {
  if (IGNORED_ATTRS.has(name)) return false
  for (const prefix of STATE_ATTR_PREFIXES) {
    if (name.startsWith(prefix)) return true
  }
  return false
}

function getAllAttrNames(node: StateNode): string[] {
  if ('getAttributeNames' in node && typeof (node as Element).getAttributeNames === 'function') {
    return (node as Element).getAttributeNames()
  }
  return Object.keys((node as Vnode).props ?? {})
}

/**
 * Return all `data-state-*` and `data-each-*` attributes on a node as a flat
 * object — attribute name → parsed value. JSON-parseable values come back
 * parsed (event/change/mount/attribute payloads); string values (signal ids,
 * each keys) come back as-is.
 *
 * Wired-markers (`data-state-wired`, `data-state-on-change-wired`) are
 * excluded — they're implementation details, not user bindings.
 *
 * Useful for:
 *   - Compound assertions: `expect(getStateAttrs(el)).toEqual({ ... })` (exact)
 *   - Regression tests: `expect(getStateAttrs(el)).not.toHaveProperty('data-state-on-blur')`
 *   - Debugging: `console.log(getStateAttrs(el))`
 */
export function getStateAttrs(node: StateNode): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  for (const name of getAllAttrNames(node)) {
    if (!isStateAttr(name)) continue
    const raw = readAttr(node, name)
    if (raw === null) continue
    try {
      out[name] = JSON.parse(raw)
    } catch {
      out[name] = raw
    }
  }
  return out
}
