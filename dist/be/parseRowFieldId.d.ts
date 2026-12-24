export declare const ROW_FIELD_PREFIX = "__row__:";
export type ParsedRowField = {
    keyValue: string;
    field: string;
};
/**
 * Parse an EachField __id into its parts.
 * Returns `null` if the id is not a row-field reference or is malformed.
 *
 * Examples:
 *   parseRowFieldId('__row__:abc:sum')      → { keyValue: 'abc', field: 'sum' }
 *   parseRowFieldId('__row__:42:name')      → { keyValue: '42', field: 'name' }
 *   parseRowFieldId('__row__:a:b:sum')      → { keyValue: 'a:b', field: 'sum' }
 *   parseRowFieldId('__row__:__KEY__:sum')  → { keyValue: '__KEY__', field: 'sum' }
 *   parseRowFieldId('calculator.sum')       → null
 */
export declare function parseRowFieldId(id: string): ParsedRowField | null;
/**
 * True if the id starts with the `__row__:` prefix (regardless of whether
 * the rest is valid). Use `parseRowFieldId` for full validation.
 */
export declare function isRowFieldId(id: string): boolean;
//# sourceMappingURL=parseRowFieldId.d.ts.map