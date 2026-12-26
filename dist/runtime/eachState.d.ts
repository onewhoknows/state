export type EachBinding = {
    field: string;
    apply: (value: unknown) => void;
};
export type EachState = {
    /** List signal id — looked up fresh via `lookup()` on every diff (HMR-safe) */
    listId: string;
    /** Key field name (e.g. `'id'`) */
    keyField: string;
    /** Template element for cloning new rows */
    template: HTMLTemplateElement | null;
    /** keyValue → top-level row elements */
    feEachItems: Map<string, Element[]>;
    feEachItemOrder?: string[];
    /** keyValue → bindings registered by bindings inside the row */
    bindings: Map<string, EachBinding[]>;
    /** keyValue → last-seen item reference (for change detection) */
    lastItems: Map<string, unknown>;
    /** Unsubscribe from the list signal — called when this wrapper is removed */
    cleanup?: () => void;
    /** Key → current item map — populated by wireEach for O(1) onEvent row resolution. */
    itemsByKey?: Map<string, unknown>;
};
export declare function setEachState(wrapper: Element, state: EachState): void;
export declare function getEachState(wrapper: Element): EachState | undefined;
export declare function registerEachBinding(state: EachState, keyValue: string, field: string, apply: (value: unknown) => void): void;
//# sourceMappingURL=eachState.d.ts.map