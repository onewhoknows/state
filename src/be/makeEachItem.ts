// src/be/makeEachItem.ts
//
// `makeEachItem` / `makeTemplateEachItem` — factory functions that construct the
// `EachItemAccessor<T>` passed to `each()`'s `render` callback at SSR time.
//
// `makeEachItem(keyValue, item)` — real row for an actual list item.
//   - `row()` returns the item
//   - `row('field')` returns an EachField with `__id: '__each-item__:<keyValue>:<field>'`
//
// `makeTemplateEachItem<T>()` — template row for the `<template>` element.
//   - Key value is the placeholder `__KEY__` (substituted per-row on client clone)
//   - `row('field')` returns an EachField with `__id: '__each-item__:__KEY__:<field>'`
//   - `row()` returns undefined
//
// The `subscribe` on EachField is a no-op at SSR time — Phase 5's `wireEach`
// reads the `__id` attributes and subscribes per-field via the enclosing list.
//
// Note on __id parsing: key values should not contain `:` — the runtime
// parses by the last `:` (field names are valid JS identifiers, never `:`-free).

import type { EachField, EachItemAccessor } from '../types.ts'

/**
 * Build a `EachItemAccessor<T>` for a real list item.
 * @param keyValue The value of the key field for this item (e.g. `item.id`)
 * @param item The full item
 */
export function makeEachItem<T>(keyValue: string | number, item: T): EachItemAccessor<T> {
  const row = (key?: keyof T): unknown => {
    if (key === undefined) return item
    const field: EachField<T[keyof T]> = {
      __kind: 'eachField',
      __id: `__each-item__:${keyValue}:${String(key)}`,
      __eachItemKey: keyValue,
      __field: String(key),
      get: () => item[key],
      untrack: () => item[key],
      subscribe: () => () => { },
    }
    return field
  }

  Object.assign(row, {
    __kind: 'row' as const,
    __eachItemKey: keyValue,
  })

  return row as unknown as EachItemAccessor<T>
}

/**
 * Build a template `EachItemAccessor<T>` — key value is the placeholder `__KEY__`.
 * Used to render the `<template data-each-template>` element for the client
 * to clone on new list items.
 */
export function makeTemplateEachItem<T>(): EachItemAccessor<T> {
  const row = (key?: keyof T): unknown => {
    if (key === undefined) return undefined
    const field: EachField<T[keyof T]> = {
      __kind: 'eachField',
      __id: `__each-item__:__KEY__:${String(key)}`,
      __eachItemKey: '__KEY__',
      __field: String(key),
      get: () => undefined as unknown as T[keyof T],
      untrack: () => undefined as unknown as T[keyof T],
      subscribe: () => () => { },
    }
    return field
  }

  Object.assign(row, {
    __kind: 'row' as const,
    __eachItemKey: '__KEY__',
  })

  return row as unknown as EachItemAccessor<T>
}
