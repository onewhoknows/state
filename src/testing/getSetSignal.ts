// state/src/testing/getSetSignal.ts

/**
 * Read `data-state-set-<id>` and parse its JSON value. The signal id is a
 * required second argument since the attribute name is dynamic per signal.
 */
export function getSetSignal(el: Element, id: string): unknown | null {
  const raw = el.getAttribute(`data-state-set-${id}`)
  if (raw === null) return null
  try { return JSON.parse(raw) } catch { return raw }
}
