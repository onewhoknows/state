// src/testing/matchesChain.ts

import type { ParsedSelector, Vnode } from '../types.ts'
import { matchesSelector } from './matchesSelector.ts'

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
export function matchesChain(
  node: Vnode,
  ancestors: Vnode[],
  chain: ParsedSelector[],
): boolean {
  if (chain.length === 0) return false
  if (!matchesSelector(node, chain[chain.length - 1])) return false

  let partIdx = chain.length - 2
  for (let i = ancestors.length - 1; i >= 0 && partIdx >= 0; i--) {
    if (matchesSelector(ancestors[i], chain[partIdx])) {
      partIdx--
    }
  }
  return partIdx < 0
}
