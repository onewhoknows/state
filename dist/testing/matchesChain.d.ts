import type { ParsedSelector, Vnode } from '../types.ts';
/**
 * Match a vnode against a chain of selectors (descendant combinator).
 *
 * The node itself must match the LAST part of the chain. Ancestors must
 * match the preceding parts in order — walking up the tree from the node,
 * each remaining part matches some ancestor of the previously-matched node.
 *
 * Order matters: for `#a #b button`, `#b` must be inside `#a`, not the
 * other way around. The walk enforces this naturally — we consume parts
 * from `chain.length - 2` down to `0` as we walk ancestors from nearest
 * to farthest.
 */
export declare function matchesChain(node: Vnode, ancestors: Vnode[], chain: ParsedSelector[]): boolean;
//# sourceMappingURL=matchesChain.d.ts.map