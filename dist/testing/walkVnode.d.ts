import type { Child } from 'hono/jsx';
import type { Vnode } from '../types.ts';
/**
 * Depth-first pre-order traversal.
 *
 * The `visit` callback receives the current node AND its ancestor chain
 * (root-first, immediate parent last). Ancestors are push/pop'd as the
 * walk descends and returns — do NOT retain the array reference across
 * callback invocations.
 *
 * Returns `true` when traversal was halted because `visit` returned `true`
 * — the parent array loop uses this to propagate the stop across siblings.
 */
export declare function walkVnode(node: Child, visit: (v: Vnode, ancestors: Vnode[]) => boolean | void, ancestors?: Vnode[]): boolean;
//# sourceMappingURL=walkVnode.d.ts.map