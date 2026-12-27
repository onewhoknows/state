// src/runtime/wire/wireOnEvent/getCurrentEachItem.ts

import { getAnEachItem } from '../getAnEachItem.ts'

export function getCurrentEachItem(e: Event): unknown {
  const currentTarget = e.currentTarget as Element | null
  if (!currentTarget) return undefined
  return getAnEachItem(currentTarget)
}
