// src/fe/helpers/push.ts

import type { Signal } from '../../types.ts'

export function push<T>(list: Signal<T[]>, item: T): void {
  list.update(({ value }) => [...value, item])
}
