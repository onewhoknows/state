// state/src/testing/getEachConfig.ts

import type { EachConfigPayload } from '../types.ts'

/** Read the each-wrapper config: `data-state-each` + `data-state-key`. */
export function getEachConfig(el: Element): EachConfigPayload | null {
  const list = el.getAttribute('data-state-each')
  const key = el.getAttribute('data-state-key')
  if (list === null || key === null) return null
  return { list, key }
}
