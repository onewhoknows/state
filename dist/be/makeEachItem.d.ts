import type { EachItemAccessor } from '../types.ts';
/**
 * Build a `EachItemAccessor<T>` for a real list item.
 * @param keyValue The value of the key field for this item (e.g. `item.id`)
 * @param item The full item
 */
export declare function makeEachItem<T>(keyValue: string | number, item: T): EachItemAccessor<T>;
/**
 * Build a template `EachItemAccessor<T>` — key value is the placeholder `__KEY__`.
 * Used to render the `<template data-each-template>` element for the client
 * to clone on new list items.
 */
export declare function makeTemplateEachItem<T>(): EachItemAccessor<T>;
//# sourceMappingURL=makeEachItem.d.ts.map