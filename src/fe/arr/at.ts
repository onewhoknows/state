// src/fe/arr/at.ts

import { track } from '../tracking.ts'
import type { ArrState } from '../../types.ts'

export function at<T>(state: ArrState<T>): (index: number) => T | undefined {
  return (index: number): T | undefined => {
    if (state.signalRef.current) track(state.signalRef.current)
    return state.items[index]
  }
}
