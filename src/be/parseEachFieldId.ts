// src/be/parseEachFieldId.ts

import type { ParsedEachField } from '../types'

// Parser for EachField __id references — the format `makeEachItem` and
// `makeTemplateEachItem` produce for `row('field')` inside `each()`'s render
// callback.
//
// Format: `__each-item__:<keyValue>:<field>`
//
// - `keyValue` — the item's key (from `item[keyField]`). May contain `:`
//   (parsed by the LAST colon — fields are valid JS identifiers, never
//   contain `:`).
// - `field` — the field name accessed via `row('field')`
//
// Template placeholders: `__KEY__` is used by `makeTemplateEachItem()` — the
// parser treats `__KEY__` as a valid key value (it's substituted per-row on
// template clone in Phase 5's `wireEach`).
//
// `wireEach` (Phase 5) uses these helpers to:
// - Detect row-field bindings (prefix check) vs normal signal/computed bindings
// - Extract keyValue + field to register the binding with the enclosing each
//   wrapper — so on list change, the wrapper re-reads the current item's
//   field value and applies it to the bound element.

export const EACH_FIELD_PREFIX = '__each-item__:'

/**
 * Parse an EachField __id into its parts.
 * Returns `null` if the id is not a row-field reference or is malformed.
 *
 * Examples:
 *   parseEachFieldId('__each-item__:abc:sum')      → { keyValue: 'abc', field: 'sum' }
 *   parseEachFieldId('__each-item__:42:name')      → { keyValue: '42', field: 'name' }
 *   parseEachFieldId('__each-item__:a:b:sum')      → { keyValue: 'a:b', field: 'sum' }
 *   parseEachFieldId('__each-item__:__KEY__:sum')  → { keyValue: '__KEY__', field: 'sum' }
 *   parseEachFieldId('calculator.sum')       → null
 */
export function parseEachFieldId(id: string): ParsedEachField | null {
  if (!id.startsWith(EACH_FIELD_PREFIX)) return null
  const rest = id.slice(EACH_FIELD_PREFIX.length)
  const lastColon = rest.lastIndexOf(':')
  if (lastColon === -1) return null
  const keyValue = rest.slice(0, lastColon)
  const field = rest.slice(lastColon + 1)
  if (!keyValue || !field) return null
  return { keyValue, field }
}

/**
 * True if the id starts with the `__each-item__:` prefix (regardless of whether
 * the rest is valid). Use `parseEachFieldId` for full validation.
 */
export function isRowFieldId(id: string): boolean {
  return id.startsWith(EACH_FIELD_PREFIX)
}
