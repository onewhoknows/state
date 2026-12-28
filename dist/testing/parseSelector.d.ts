import type { ParsedSelector } from '../types.ts';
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
export declare function parseSelector(selector: string): ParsedSelector[];
//# sourceMappingURL=parseSelector.d.ts.map