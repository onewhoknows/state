// src/fe/subscribers/deltaSubscribersMap.ts

import type { ArrayDelta, ArraySignal } from '../../types.ts'

export type DeltaSub<T> = (delta: ArrayDelta<T>) => void

export const DELTA_SUBSCRIBERS = new WeakMap<ArraySignal<any>, Set<DeltaSub<any>>>()
export const EMPTY_DELTA_SET: ReadonlySet<DeltaSub<any>> = new Set()
