// src/runtime/runOnDemand.ts
//
// Wire a specific root's subtree — for HTML fragments inserted after initial
// page load (e.g., after `container.innerHTML = await fetchFragment()`).

import { wireTree } from './wire/wireTree.ts'

export function runOnDemand(root: Document | Element = document): void {
  wireTree(root)
}
