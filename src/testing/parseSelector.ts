// src/testing/parseSelector.ts

import type { ParsedSelector } from '../types.ts'

/**
 * Parse a CSS-lite selector into a chain of parts.
 *
 * Supports descendant combinator (space): `#calculator .buttons button`
 * means "a <button> at any depth inside a `.buttons` at any depth inside
 * `#calculator`". Returns an array from outermost ancestor to innermost
 * target.
 *
 * A simple selector like `form` returns `[{ tag: 'form' }]`.
 * An empty selector returns `[{}]` — matches any node (backward-compatible
 * with the pre-chain behavior).
 *
 * Splits on one-or-more whitespace. Does not support `>` direct-child or
 * `,` selector lists.
 */
export function parseSelector(selector: string): ParsedSelector[] {
  const parts = selector.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return [{}]
  return parts.map(parseSingle)
}

function parseSingle(s: string): ParsedSelector {
  const result: ParsedSelector = {}
  let str = s
  const attrMatch = str.match(/\[([^\]]+)\]/)
  if (attrMatch) {
    result.attr = attrMatch[1]
    str = str.replace(attrMatch[0], '')
  }
  const classMatch = str.match(/\.([\w-]+)/)
  if (classMatch) {
    result.className = classMatch[1]
    str = str.replace(classMatch[0], '')
  }
  const idMatch = str.match(/#([\w-]+)/)
  if (idMatch) {
    result.id = idMatch[1]
    str = str.replace(idMatch[0], '')
  }
  str = str.trim()
  if (str) result.tag = str
  return result
}
