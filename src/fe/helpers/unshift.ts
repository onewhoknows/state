// src/fe/helpers/unshift.ts

import type { Signal } from '../../types.ts'

export function unshift<T>(list: Signal<T[]>, item: T): void {
  list.update(({ value }) => [item, ...value])
}
