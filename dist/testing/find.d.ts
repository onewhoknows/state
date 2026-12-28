import type { Child } from 'hono/jsx';
import type { Vnode } from '../types.ts';
/**
 * Find the first vnode matching a CSS-lite selector (with descendant
 * combinator support). Depth-first pre-order — matches the first hit in
 * document order.
 */
export declare function find(vnode: Child, selector: string): Vnode | null;
//# sourceMappingURL=find.d.ts.map