// src/fe/arr/untrack.ts

import type { ArrState } from '../../types.ts'

export function untrack<T>(state: ArrState<T>): () => readonly T[] {
  return (): readonly T[] => state.items
}
