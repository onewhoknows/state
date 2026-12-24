// src/runtime/wire/wireOnEvent/resolveCurrentRowItem.ts

import { resolveRowFromElement } from '../resolveRowFromElement.ts'

export function resolveCurrentRowItem(e: Event): unknown {
  const currentTarget = e.currentTarget as Element | null
  if (!currentTarget) return undefined
  return resolveRowFromElement(currentTarget)
}
