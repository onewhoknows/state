import type { ParsedSelector, Vnode } from '../types.ts';
/**
 * Match a vnode against a parsed selector.
 *
 * Handles all three tag forms:
 *   - string: server-side JSX (`hono/jsx` runtime)
 *   - symbol: fragments (never match a tag selector)
 *   - function: Hono's /dom runtime intrinsics — wraps form, input, button,
 *     select, textarea, and label as functions whose `.name` matches the tag
 *     (e.g. `function form() {}`). Match these by `.name`. Anonymous functions
 *     (empty name) yield `undefined` — they never satisfy an explicit tag check.
 *
 * The `sel.tag !== undefined` guard (vs. `sel.tag && ...`) treats an explicit
 * empty-string tag as "match empty-name tags" rather than "wildcard".
 */
export declare function matchesSelector(node: Vnode, sel: ParsedSelector): boolean;
//# sourceMappingURL=matchesSelector.d.ts.map