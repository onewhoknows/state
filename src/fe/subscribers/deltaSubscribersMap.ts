// src/fe/subscribers/deltaSubscribersMap.ts

import type { Source } from '../../types.ts'

export type DeltaSub<T = any> = (delta: T) => void

export const DELTA_SUBSCRIBERS = new WeakMap<Source, Set<DeltaSub>>()
export const EMPTY_DELTA_SET: ReadonlySet<DeltaSub> = new Set()
