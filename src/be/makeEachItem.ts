// src/be/makeEachItem.ts


import type { EachField, EachItemAccessor } from '../types.ts'

/**
 * Build a `EachItemAccessor<T>` for a real list item.
 * @param keyValue The value of the key field for this item (e.g. `item.id`)
 * @param item The full item
 * @param index 0-based position of this item in the list (becomes `__index`)
 */
export function makeEachItem<T>(
  keyValue: string | number,
  item: T,
  index: number,
): EachItemAccessor<T> {
  const feEachItem = (key?: keyof T): unknown => {
    if (key === undefined) return item
    const field: EachField<T[keyof T]> = {
      __kind: 'eachField',
      __id: `__each-item__:${keyValue}:${String(key)}`,
      __eachItemKey: keyValue,
      __field: String(key),
      __index: index,
      get: () => item[key],
      untrack: () => item[key],
      subscribe: () => () => { },
    }
    return field
  }

  Object.assign(feEachItem, {
    __kind: 'feEachItem' as const,
    __eachItemKey: keyValue,
    __index: index,
  })

  return feEachItem as unknown as EachItemAccessor<T>
}

/**
 * Build a template `EachItemAccessor<T>` — key value is the placeholder
 * `__KEY__`, `__index` is `-1`. Used to render the `<template
 * data-each-template>` element for the client to clone on new list items.
 */
export function makeTemplateEachItem<T>(): EachItemAccessor<T> {
  const feEachItem = (key?: keyof T): unknown => {
    if (key === undefined) return undefined
    const field: EachField<T[keyof T]> = {
      __kind: 'eachField',
      __id: `__each-item__:__KEY__:${String(key)}`,
      __eachItemKey: '__KEY__',
      __field: String(key),
      __index: -1,
      get: () => undefined as unknown as T[keyof T],
      untrack: () => undefined as unknown as T[keyof T],
      subscribe: () => () => { },
    }
    return field
  }

  Object.assign(feEachItem, {
    __kind: 'feEachItem' as const,
    __eachItemKey: '__KEY__',
    __index: -1,
  })

  return feEachItem as unknown as EachItemAccessor<T>
}
