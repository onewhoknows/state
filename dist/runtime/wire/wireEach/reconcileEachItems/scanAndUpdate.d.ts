import type { EachState } from '../../../eachState.ts';
export declare function scanAndUpdate(state: EachState, newList: Array<Record<string, unknown>>): {
    newKeys: Set<string>;
    toAdd: Array<Record<string, unknown>>;
    matched: number;
};
//# sourceMappingURL=scanAndUpdate.d.ts.map