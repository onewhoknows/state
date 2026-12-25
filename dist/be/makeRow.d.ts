import type { EachItemAccessor } from '../types.ts';
/**
 * Build a `RowAccessor<T>` for a real list item.
 * @param keyValue The value of the key field for this item (e.g. `item.id`)
 * @param item The full item
 */
export declare function makeRow<T>(keyValue: string | number, item: T): EachItemAccessor<T>;
/**
 * Build a template `RowAccessor<T>` — key value is the placeholder `__KEY__`.
 * Used to render the `<template data-each-template>` element for the client
 * to clone on new list items.
 */
export declare function makeTemplateRow<T>(): EachItemAccessor<T>;
//# sourceMappingURL=makeRow.d.ts.map