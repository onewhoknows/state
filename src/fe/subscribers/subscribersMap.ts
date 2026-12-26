// src/fe/subscribers/subscribersMap.ts

import type { Source } from '../../types.ts'

export type Sub = (v: any) => void

export const SUBSCRIBERS = new WeakMap<Source, ReadonlySet<Sub> | readonly Sub[]>()
export const EMPTY_SET: ReadonlySet<Sub> = new Set()
