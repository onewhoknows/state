// state/src/testing/getOnMount.ts

import type { OnMountPayload } from '../types.ts'

/** Read and parse `data-state-on-mount`. */
export function getOnMount(el: Element): OnMountPayload | null {
  const raw = el.getAttribute('data-state-on-mount')
  if (raw === null) return null
  try {
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return null
    return parsed as OnMountPayload
  } catch {
    return null
  }
}
