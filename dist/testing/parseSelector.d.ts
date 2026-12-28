import type { ParsedSelector } from '../types.ts';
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
export declare function parseSelector(selector: string): ParsedSelector[];
//# sourceMappingURL=parseSelector.d.ts.map