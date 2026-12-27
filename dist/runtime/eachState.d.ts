export type EachBinding = {
    field: string;
    apply: (value: unknown) => void;
};
export type EachState = {
    /** List signal id — looked up fresh via `lookup()` on every diff (HMR-safe) */
    listId: string;
    /** Key field name (e.g. `'id'`) */
    keyField: string;
    /** Template element for cloning new children */
    template: HTMLTemplateElement | null;
    /** keyValue → top-level child elements */
    children: Map<string, Element[]>;
    childrenOrder?: string[];
    /** keyValue → bindings registered by bindings inside the child */
    bindings: Map<string, EachBinding[]>;
    /** keyValue → last-seen item reference (for change detection) */
    lastItems: Map<string, unknown>;
    /** Unsubscribe from the list signal — called when this wrapper is removed */
    cleanup?: () => void;
    /**
     * keyValue → current item — populated by wireEach for O(1) row resolution.
     * Values are raw items. Populated in the same pass as `indexByKey`.
     */
    itemsByKey?: Map<string, unknown>;
    /**
     * keyValue → 0-based index in the current list — populated alongside
     * `itemsByKey` in the same pass by wireEach. Enables O(1) resolution of
     * both the item and its `__index` in `getAnEachItem` (no list scan).
     */
    indexByKey?: Map<string, number>;
};
export declare function setEachState(wrapper: Element, state: EachState): void;
export declare function getEachState(wrapper: Element): EachState | undefined;
export declare function registerEachBinding(state: EachState, keyValue: string, field: string, apply: (value: unknown) => void): void;
//# sourceMappingURL=eachState.d.ts.map