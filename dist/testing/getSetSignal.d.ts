import type { StateNode } from '../types.ts';
/**
 * Read `data-state-set-<id>` and parse its JSON value. The signal id is a
 * required second argument since the attribute name is dynamic per signal.
 */
export declare function getSetSignal(node: StateNode, id: string): unknown | null;
//# sourceMappingURL=getSetSignal.d.ts.map