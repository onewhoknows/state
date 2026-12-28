import type { ParsedSelector } from '../types.ts'

/** Parse a CSS-lite selector: `tag`, `.class`, `#id`, `tag.class`, `[attr]`. */
export function parseSelector(selector: string): ParsedSelector {
  const result: ParsedSelector = {}
  let s = selector
  const attrMatch = s.match(/\[([^\]]+)\]/)
  if (attrMatch) {
    result.attr = attrMatch[1]
    s = s.replace(attrMatch[0], '')
  }
  const classMatch = s.match(/\.([\w-]+)/)
  if (classMatch) {
    result.className = classMatch[1]
    s = s.replace(classMatch[0], '')
  }
  const idMatch = s.match(/#([\w-]+)/)
  if (idMatch) {
    result.id = idMatch[1]
    s = s.replace(idMatch[0], '')
  }
  s = s.trim()
  if (s) result.tag = s
  return result
}
