// src/testing/getStateAttrs.ts

const STATE_ATTR_PREFIXES = ['data-state-', 'data-each-'] as const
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

/**
 * Return all `data-state-*` and `data-each-*` attributes on an element as a
 * flat object — attribute name → parsed value. JSON-parseable values come
 * back parsed (event/change/mount/attribute payloads); string values (signal
 * ids, each keys) come back as-is. Wired-markers excluded.
 */
export function getStateAttrs(el: Element): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  for (const name of el.getAttributeNames()) {
    if (!isStateAttr(name)) continue
    const raw = el.getAttribute(name)
    if (raw === null) continue
    try {
      out[name] = JSON.parse(raw)
    } catch {
      out[name] = raw
    }
  }
  return out
}
