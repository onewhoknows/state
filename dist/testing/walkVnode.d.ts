import type { Child } from 'hono/jsx';
import type { Vnode } from '../types.ts';
/**
 * Depth-first pre-order traversal. Returns `true` when traversal was halted
 * because `visit` returned `true` — the parent array loop uses this return
 * value to propagate the stop across siblings.
 *
 * Callers that don't care about the return value can ignore it (the function
 * is still effectively void for them).
 */
export declare function walkVnode(node: Child, visit: (v: Vnode) => boolean | void): boolean;
//# sourceMappingURL=walkVnode.d.ts.map