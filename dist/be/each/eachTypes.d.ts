import type { Child } from 'hono/jsx';
import type { Signal, Computed, RowAccessor } from '../../fe/types.ts';
export type EachConfig<T> = {
    /** The list signal or computed. Rendered in array order. */
    list: Signal<T[]> | Computed<T[]>;
    /** Field name used to extract unique keys for reconciliation. */
    key: keyof T;
    /**
     * Render one row. Returns an element or fragment (multiple top-level
     * elements). All top-level elements get `data-each-row="<keyValue>"`.
     */
    render: (row: RowAccessor<T>) => Child;
    /**
     * Wrapper element. Cloned with `data-state-each` + `data-state-key` +
     * children (rows + template). If omitted, defaults to `<div />`.
     * Must be an element — fragments/text throw at runtime.
     */
    wrapper?: Child;
};
//# sourceMappingURL=eachTypes.d.ts.map