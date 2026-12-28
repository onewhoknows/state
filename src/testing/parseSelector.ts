// src/testing/parseSelector.ts

import type { ParsedSelector } from '../types.ts'

/**
 * Parse a CSS-lite selector into a chain of parts.
 *
 * Supports descendant combinator (space), tag, `.class`, `#id`,
 * `[attr]` (presence), and `[attr="value"]` / `[attr='value']` / `[attr=value]`
 * (attribute value match).
 *
 * Returns an array from outermost ancestor to innermost target. A simple
 * selector like `form` returns `[{ tag: 'form' }]`. An empty selector
 * returns `[{}]` — matches any node.
 */
export function parseSelector(selector: string): ParsedSelector[] {
  const parts = selector.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return [{}]
  return parts.map(parseSingle)
}

function parseSingle(s: string): ParsedSelector {
  const result: ParsedSelector = {}
  let str = s

  // Match [attr], [attr="value"], [attr='value'], [attr=value].
  // Group 1 = attribute name (no ], =)
  // Group 2 = optional value (no quotes or ])
  // Quotes around the value are optional and stripped.
  const attrMatch = str.match(/\[([^\]=]+)(?:=["']?([^"'\]]*)["']?)?\]/)
  if (attrMatch) {
    result.attr = attrMatch[1]
    if (attrMatch[2] !== undefined) {
      result.attrValue = attrMatch[2]
    }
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
