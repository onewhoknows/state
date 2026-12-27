// src/be/parseEachFieldId.ts

import type { ParsedEachField } from '../types'

export const EACH_FIELD_PREFIX = '__each-item__:'

/**
 * Parse an EachField __id into its parts.
 * Returns `null` if the id is not a each-item-field reference or is malformed.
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
export function isEachItemFieldId(id: string): boolean {
  return id.startsWith(EACH_FIELD_PREFIX)
}
