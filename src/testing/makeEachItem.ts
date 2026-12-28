import type { EachItemAccessor } from '../types.ts'
import { makeEachItem as runtimeMakeEachItem } from '../makeEachItem/makeEachItem.ts'

/**
 * Build an `EachItemAccessor` for tests. Thin wrapper over the runtime
 * factory — `index` defaults to 0 for convenience.
 */
export function makeEachItem<T>(
  keyValue: string | number,
  item: T,
  index: number = 0,
): EachItemAccessor<T> {
  return runtimeMakeEachItem(keyValue, item, index)
}
